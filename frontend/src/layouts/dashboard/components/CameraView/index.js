// frontend/src/layouts/dashboard/components/CameraView/index.js

import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import Hls from "hls.js";

import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import apiClient from "apiClient";

function CameraView({ camera, onRemove }) {
  const videoPlayerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const [streamDetails, setStreamDetails] = useState(null);

  const fetchStreamDetails = async () => {
    const cameraPath = camera.name;
    if (!cameraPath) return;

    try {
      const { data } = await apiClient(`/api/stream-details/${cameraPath}`);
      setStreamDetails(data);
    } catch (err) {
      console.error("Error fetching stream details:", err);
      // Set a default error state for details if the fetch fails
      setStreamDetails({ connectedClients: "?", encryptionType: "Unknown", isSecure: false });
    }
  };

  // --- EFFECT 1: Handles HLS Player Setup and Teardown ---
  // This effect runs ONLY when the camera prop changes.
  useEffect(() => {
    // Reset all states when the camera changes to ensure a clean start
    setIsLoading(true);
    setError(null);
    setIsOnline(false);
    setStreamDetails(null);

    const hlsUrl = `${process.env.REACT_APP_MTX_HLS_URL}/${camera.name}/index.m3u8`;
    const videoElement = videoPlayerRef.current;
    let hlsPlayer;

    if (!videoElement) return;

    // Define handlers once to attach/detach them
    const onManifestParsed = () => {
      videoElement.play().catch(() => console.error("Autoplay was prevented."));
      setIsLoading(false);
      setIsOnline(true);
      fetchStreamDetails(); // Fetch details once right after connection
    };

    const onHlsError = (event, data) => {
      if (data.fatal) {
        setError(`Stream error: ${data.details}`);
        setIsLoading(false);
        setIsOnline(false);
      }
    };

    const onNativeError = () => {
      setError("Could not load the stream.");
      setIsLoading(false);
      setIsOnline(false);
    };

    if (Hls.isSupported()) {
      hlsPlayer = new Hls();
      hlsPlayer.loadSource(hlsUrl);
      hlsPlayer.attachMedia(videoElement);
      hlsPlayer.on(Hls.Events.MANIFEST_PARSED, onManifestParsed);
      hlsPlayer.on(Hls.Events.ERROR, onHlsError);
    } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
      videoElement.src = hlsUrl;
      videoElement.addEventListener("loadedmetadata", onManifestParsed);
      videoElement.addEventListener("error", onNativeError);
    } else {
      setError("HLS is not supported in this browser.");
      setIsLoading(false);
    }

    // Cleanup function: This is crucial to prevent memory leaks and errors.
    return () => {
      if (hlsPlayer) {
        hlsPlayer.destroy();
      }
      // Also clean up native event listeners if they were used
      videoElement.removeEventListener("loadedmetadata", onManifestParsed);
      videoElement.removeEventListener("error", onNativeError);
      videoElement.src = ""; // Clear the source
    };
  }, [camera.name]); // This effect only depends on the camera name.

  // --- EFFECT 2: Handles Polling for Stream Details ---
  // This effect starts/stops the interval based on the online status.
  useEffect(() => {
    if (isOnline) {
      const intervalId = setInterval(fetchStreamDetails, 10000); // Poll every 10 seconds
      // The cleanup function for THIS effect clears the interval
      return () => clearInterval(intervalId);
    }
  }, [isOnline, camera.name]); // Runs when online status or camera changes.

  return (
    <MDBox
      sx={{
        width: "100%",
        paddingTop: "56.25%",
        backgroundColor: "#222",
        borderRadius: "0.75rem",
        position: "relative",
        overflow: "hidden",
        "&:hover .delete-button": {
          opacity: 1,
        },
      }}
    >
      {/* Online/Offline Badge */}
      <MDBox
        sx={{
          position: "absolute",
          top: "8px",
          left: "8px",
          py: "1px",
          px: "7px",
          borderRadius: "6px",
          backgroundColor: isOnline ? "rgba(46, 204, 113, 0.7)" : "rgba(231, 76, 60, 0.7)",
          backdropFilter: "blur(4px)",
          zIndex: 2,
        }}
      >
        <MDTypography
          variant="caption"
          color="white"
          fontWeight="bold"
          sx={{ textTransform: "uppercase", fontSize: "0.65rem" }}
        >
          {isOnline ? "ONLINE" : "OFFLINE"}
        </MDTypography>
      </MDBox>

      {/* Delete Button */}
      <MDBox
        className="delete-button"
        sx={{
          position: "absolute",
          top: 0,
          right: 0,
          p: 0.5,
          zIndex: 3,
          opacity: 0,
          transition: "opacity 0.2s ease-in-out",
        }}
      >
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            onRemove();
          }}
          size="small"
          sx={{
            color: "white",
            backgroundColor: "rgba(0,0,0,0.4)",
            "&:hover": { backgroundColor: "rgba(0,0,0,0.6)" },
          }}
        >
          <Icon>delete</Icon>
        </IconButton>
      </MDBox>

      {/* Camera Name */}
      <MDBox
        sx={{
          position: "absolute",
          bottom: "8px",
          left: "8px",
          py: "2px",
          px: "8px",
          borderRadius: "6px",
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          zIndex: 2,
        }}
      >
        <MDTypography variant="button" color="white" fontWeight="medium">
          {camera.name}
        </MDTypography>
      </MDBox>

      {/* --- CORRECTED BADGE LOGIC RESTORED FROM YOUR ORIGINAL CODE --- */}
      {isOnline &&
        (camera.rtspUrl.startsWith("rtsps://") ? (
          <MDBox
            sx={{
              position: "absolute",
              bottom: "8px",
              right: "8px",
              zIndex: 2,
              textAlign: "right",
              px: "8px",
            }}
          >
            <MDBadge badgeContent="Secure" color="success" variant="gradient" size="sm" container />
            {/* The extra details now appear only when they are fetched */}
            {streamDetails && (
              <>
                <MDTypography
                  variant="caption"
                  color="white"
                  fontWeight="light"
                  sx={{ display: "block", mt: 0.5 }}
                >
                  {streamDetails.encryptionType}
                </MDTypography>
                <MDTypography
                  variant="caption"
                  color="white"
                  fontWeight="light"
                  sx={{ display: "block" }}
                >
                  Viewers: {streamDetails.connectedClients}
                </MDTypography>
              </>
            )}
          </MDBox>
        ) : (
          <MDBox
            sx={{
              position: "absolute",
              bottom: "8px",
              right: "8px",
              zIndex: 2,
              textAlign: "right",
            }}
          >
            <MDBadge badgeContent="Unsecure" color="error" variant="gradient" size="sm" container />
            {/* Unsecure streams can also show viewer count when available */}
            {streamDetails && (
              <MDTypography
                variant="caption"
                color="white"
                fontWeight="light"
                sx={{ display: "block", mt: 0.5 }}
              >
                Viewers: {streamDetails.connectedClients}
              </MDTypography>
            )}
          </MDBox>
        ))}

      {/* Video Player Element */}
      <video
        ref={videoPlayerRef}
        autoPlay
        muted
        playsInline
        controls={false}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
      />

      {/* Loading/Error Overlay */}
      {(isLoading || error) && (
        <MDBox
          display="flex"
          justifyContent="center"
          alignItems="center"
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            zIndex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
          }}
        >
          {isLoading ? (
            <CircularProgress color="info" />
          ) : (
            <MDTypography sx={{ textAlign: "center", color: "white", p: 2 }}>
              <Icon color="error">error_outline</Icon>
              <br />
              {error}
            </MDTypography>
          )}
        </MDBox>
      )}
    </MDBox>
  );
}

CameraView.propTypes = {
  camera: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    name: PropTypes.string.isRequired,
    rtspUrl: PropTypes.string.isRequired,
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
};

export default CameraView;
