// frontend/src/layouts/dashboard/components/CameraView/index.js

import { useState, useEffect, useRef } from "react";
import PropTypes from "prop-types";
import JsmpegPlayer from "@cycjimmy/jsmpeg-player";

// @mui material components
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

function CameraView({ camera, onRemove }) {
  const [streamUrl, setStreamUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isOnline, setIsOnline] = useState(false);
  const videoCanvasRef = useRef(null);
  const [streamDetails, setStreamDetails] = useState(null);

  const fetchStreamDetails = async () => {
    // For your static YAML config, the camera 'path' is its name (e.g., 'cam1', 'cam2').
    // The `camera.name` from props will be used as the path.
    const cameraPath = camera.name;
    if (!cameraPath) return; // Don't run if there's no path

    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch(`http://localhost:5000/api/stream-details/${cameraPath}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch stream details from the server.");
      }
      const data = await response.json();
      setStreamDetails(data);
    } catch (err) {
      console.error("Error fetching stream details:", err);
      // Set a default error state so the UI can show something is wrong
      setStreamDetails({ connectedClients: '?', encryptionType: 'Unknown', isSecure: false });
    }
  };

  useEffect(() => {
    const startStreamForCamera = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch("http://localhost:5000/api/start-stream", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rtspUrl: camera.rtspUrl }),
        });
        if (!response.ok) {
          setIsOnline(false);
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to start stream");
        }
        const data = await response.json();
        const wsUrl = `ws://localhost:${data.wsPort}`;
        setStreamUrl(wsUrl);
      } catch (err) {
        setIsOnline(false);
        console.error(`Error starting stream for ${camera.name}:`, err);
        setError(err.message);
        setIsLoading(false);
      }
    };
    startStreamForCamera();
  }, [camera.rtspUrl, camera.name]);

  useEffect(() => {
    let player;
    if (streamUrl && videoCanvasRef.current) {
      player = new JsmpegPlayer.Player(streamUrl, {
        canvas: videoCanvasRef.current,
        autoplay: true,
        onPlay: () => {
          setIsLoading(false);
          setIsOnline(true);
          setError(null);
          fetchStreamDetails();
        },
        onStalled: () => {
          setIsOnline(false);
          setError("Stream connection is unstable.");
        },
        onEnded: () => {
          setIsOnline(false);
          setError("Stream has ended.");
        },
      });
    }
    return () => {
      if (player) {
        player.destroy();
      }
    };
  }, [streamUrl]);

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
      {/* --- SMALLER, TRANSLUCENT STATUS BOX --- */}
      <MDBox
        sx={{
          position: "absolute",
          top: "8px",
          left: "8px",
          py: "1px", // Reduced vertical padding
          px: "7px", // Reduced horizontal padding
          borderRadius: "6px",
          // Translucent colors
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
            onRemove(camera.id);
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

      {/* --- ENHANCED NAMEPLATE --- */}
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

      {streamDetails && streamDetails.status === "active" && (
        // --- This is a ternary operator. It checks if the stream is secure. ---
        streamDetails.isSecure ? (
          // If TRUE (stream is secure), display the full information box.
          <MDBox
            sx={{
              position: "absolute",
              bottom: "36px",
              left: "8px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              zIndex: 2,
              backgroundColor: "rgba(0, 0, 0, 0.5)",
              padding: "4px 8px",
              borderRadius: "6px",
            }}
          >
            <MDBadge
              badgeContent="Secure"
              color="success"
              variant="gradient"
              size="sm"
              container
            />
            <MDTypography variant="caption" color="white" fontWeight="light">
              Encryption: {streamDetails.encryptionType}
            </MDTypography>
            <MDTypography variant="caption" color="white" fontWeight="light">
              Viewers: {streamDetails.connectedClients}
            </MDTypography>
          </MDBox>
        ) : (
          // If FALSE (stream is unsecure), display only a single, small badge.
          <MDBox
            sx={{
              position: "absolute",
              bottom: "8px", // Positioned in the corner
              right: "8px",  // Positioned in the corner
              zIndex: 2,
            }}
          >
            <MDBadge
              badgeContent="Unsecure"
              color="error"
              variant="gradient"
              size="xs" // Using the smallest size
              container
            />
          </MDBox>
        )
      )}

      <canvas
        ref={videoCanvasRef}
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
