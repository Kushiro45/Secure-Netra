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

function CameraView({ camera, onRemove }) {
  const [streamUrl, setStreamUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const videoCanvasRef = useRef(null);

  useEffect(() => {
    const startStreamForCamera = async () => {
      setIsLoading(true);
      setError(null);
      try {
        // --- THIS IS THE FIX ---
        // Use "authToken" to match the key used in your sign-in component.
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
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to start stream");
        }
        const data = await response.json();
        const wsUrl = `ws://localhost:${data.wsPort}`;
        setStreamUrl(wsUrl);
      } catch (err) {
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
      setIsLoading(false);
      player = new JsmpegPlayer.Player(streamUrl, {
        canvas: videoCanvasRef.current,
        autoplay: true,
        onStalled: () => {
          setError("Stream stalled. Reconnecting...");
          setIsLoading(true);
        },
        onPlay: () => {
          setError(null);
          setIsLoading(false);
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
        backgroundColor: "#000",
        borderRadius: "0.75rem",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <MDBox sx={{ position: "absolute", top: 0, right: 0, p: 0.5, zIndex: 3 }}>
        <IconButton
          onClick={() => onRemove(camera.id)}
          size="small"
          sx={{
            color: "white",
            backgroundColor: "rgba(0,0,0,0.3)",
            "&:hover": { backgroundColor: "rgba(0,0,0,0.5)" },
          }}
        >
          <Icon>delete</Icon>
        </IconButton>
      </MDBox>
      <MDTypography
        sx={{
          position: "absolute",
          bottom: "8px",
          left: "8px",
          color: "white",
          backgroundColor: "rgba(0,0,0,0.5)",
          padding: "2px 8px",
          borderRadius: "4px",
          fontSize: "0.875rem",
          zIndex: 2,
        }}
      >
        {camera.name}
      </MDTypography>

      <canvas
        ref={videoCanvasRef}
        style={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%" }}
      />

      {isLoading && (
        <MDBox
          display="flex"
          justifyContent="center"
          alignItems="center"
          sx={{ position: "absolute", top: 0, left: 0, width: "100%", height: "100%", zIndex: 1 }}
        >
          <CircularProgress color="info" />
        </MDBox>
      )}
      {error && !isLoading && (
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
            p: 2,
            zIndex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
          }}
        >
          <MDTypography color="error" sx={{ textAlign: "center", color: "white" }}>
            <Icon>error_outline</Icon>
            <br />
            {error}
          </MDTypography>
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
