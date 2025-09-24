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
      setStreamDetails({ connectedClients: "?", encryptionType: "Unknown", isSecure: false });
    }
  };

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    setIsOnline(false);
    setStreamDetails(null); // Reset details on camera change

    const hlsUrl = `${process.env.REACT_APP_MTX_HLS_URL}/${camera.name}/index.m3u8`;
    const videoElement = videoPlayerRef.current;
    let hlsPlayer;

    if (!videoElement) {
      return;
    }

    if (Hls.isSupported()) {
      hlsPlayer = new Hls();
      hlsPlayer.loadSource(hlsUrl);
      hlsPlayer.attachMedia(videoElement);

      hlsPlayer.on(Hls.Events.MANIFEST_PARSED, () => {
        videoElement.play().catch(() => console.error("Autoplay was prevented."));
        setIsLoading(false);
        setIsOnline(true);
        fetchStreamDetails();
      });

      hlsPlayer.on(Hls.Events.ERROR, (event, data) => {
        if (data.fatal) {
          setError(`Stream error: ${data.details}`);
          setIsLoading(false);
          setIsOnline(false);
        }
      });
    } else if (videoElement.canPlayType("application/vnd.apple.mpegurl")) {
      videoElement.src = hlsUrl;
      videoElement.addEventListener("loadedmetadata", () => {
        videoElement.play().catch(() => console.error("Autoplay was prevented."));
        setIsLoading(false);
        setIsOnline(true);
        fetchStreamDetails();
      });
      videoElement.addEventListener("error", () => {
        setError("Could not load the stream.");
        setIsLoading(false);
        setIsOnline(false);
      });
    } else {
      setError("HLS is not supported in this browser.");
      setIsLoading(false);
    }

    // Set up an interval to periodically refresh stream details
    const intervalId = setInterval(() => {
      if (isOnline) {
        fetchStreamDetails();
      }
    }, 10000); // Refresh every 10 seconds

    return () => {
      if (hlsPlayer) {
        hlsPlayer.destroy();
      }
      clearInterval(intervalId); // Clear the interval on cleanup
    };
  }, [camera.name, isOnline]); // Re-run effect if isOnline changes to set/clear interval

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

      {/* --- RESOLVED CONFLICT BLOCK --- */}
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
            }}
          >
            <MDBadge badgeContent="Unsecure" color="error" variant="gradient" size="sm" container />
          </MDBox>
        ))}
      {/* --- END RESOLVED BLOCK --- */}

      <video
        ref={videoPlayerRef}
        autoPlay
        muted
        playsInline
        controls={false}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
      />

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
