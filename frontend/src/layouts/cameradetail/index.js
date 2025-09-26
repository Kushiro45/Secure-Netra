// frontend/src/layouts/cameradetail/index.js

import React, { useState, useEffect, useRef } from "react";
import { useParams } from "react-router-dom";
import PropTypes from "prop-types";
import JSMpeg from "@cycjimmy/jsmpeg-player";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import List from "@mui/material/List";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemText from "@mui/material/ListItemText";
import ListItemIcon from "@mui/material/ListItemIcon";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// API Client
import apiClient from "apiClient";

// ---------------- JSMpegPlayer (dedicated live canvas) ----------------
const JSMpegPlayer = ({ wsUrl }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!wsUrl || !canvasRef.current) return undefined;

    const player = new JSMpeg.Player(wsUrl, {
      canvas: canvasRef.current,
      autoplay: true,
    });

    return () => {
      if (player) {
        player.destroy();
      }
    };
  }, [wsUrl]);

  return <canvas ref={canvasRef} style={{ width: "100%", height: "auto" }} />;
};

JSMpegPlayer.propTypes = {
  wsUrl: PropTypes.string,
};

JSMpegPlayer.defaultProps = {
  wsUrl: null,
};

// ---------------- Main Camera Detail Page ----------------
function CameraDetail() {
  const { id } = useParams();
  const [camera, setCamera] = useState(null);
  const [recordings, setRecordings] = useState([]);
  const [liveStreamUrl, setLiveStreamUrl] = useState(null);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);
  const [isLive, setIsLive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaybackLoading, setIsPlaybackLoading] = useState(false);
  const currentObjectUrl = useRef(null); // Use a ref to hold the current blob URL

  // Fetch camera info + live + recordings
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const allCameras = await apiClient("/api/cameras");
        const currentCamera = allCameras.find((cam) => cam.id === parseInt(id, 10));

        if (!currentCamera) throw new Error("Camera not found");
        setCamera(currentCamera);

        // Start live stream
        const streamData = await apiClient("/api/start-stream", {
          method: "POST",
          body: JSON.stringify({ rtspUrl: currentCamera.rtspUrl }),
        });

        const wsUrl = `ws://localhost:${streamData.wsPort}`;
        setLiveStreamUrl(wsUrl);
        setSelectedVideoUrl(wsUrl); // Initially, show the live stream
        setIsLive(true);

        // Fetch recordings list
        const recordingsData = await apiClient(`/api/cameras/${id}/recordings`);
        setRecordings(recordingsData);
      } catch (error) {
        console.error("Failed to fetch camera data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    // Cleanup function to revoke the URL when the component unmounts
    return () => {
      if (currentObjectUrl.current) {
        URL.revokeObjectURL(currentObjectUrl.current);
      }
    };
  }, [id]);

  // Handle clicking a recording
  const handleRecordingClick = async (recordingFile) => {
    setIsPlaybackLoading(true);
    setSelectedVideoUrl(null); // Clear the previous video
    setIsLive(false);

    // Clean up the previous blob URL before creating a new one
    if (currentObjectUrl.current) {
      URL.revokeObjectURL(currentObjectUrl.current);
    }

    try {
      const url = new URL(camera.rtspUrl);
      const actualPath = url.pathname.substring(1);
      const requestUrl = `/recordings/${actualPath}/${recordingFile}`;

      // Fetch as a 'blob' using our updated apiClient
      const videoBlob = await apiClient(requestUrl, {}, "blob");

      const objectURL = URL.createObjectURL(videoBlob);
      currentObjectUrl.current = objectURL; // Store the new URL in the ref
      setSelectedVideoUrl(objectURL);
    } catch (error) {
      console.error("Error fetching recording:", error);
    } finally {
      setIsPlaybackLoading(false);
    }
  };

  // Switch back to live
  const handleLiveClick = () => {
    setIsLive(true);
    setSelectedVideoUrl(liveStreamUrl);
    // Clean up the blob URL when switching back to live
    if (currentObjectUrl.current) {
      URL.revokeObjectURL(currentObjectUrl.current);
      currentObjectUrl.current = null;
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox mt={8} display="flex" justifyContent="center">
          <CircularProgress color="info" />
        </MDBox>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* --- THIS IS THE KEY CHANGE --- */}
      {/* We are now passing the camera name as a prop to the DashboardNavbar */}
      <DashboardNavbar cameraName={camera ? camera.name : "Loading..."} />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          {/* Video Player Section */}
          <Grid item xs={12}>
            <Card>
              <MDBox p={3}>
                <MDTypography variant="h4" gutterBottom>
                  {camera ? camera.name : "Camera"}
                </MDTypography>
                <MDBox
                  sx={{
                    position: "relative",
                    width: "100%",
                    paddingTop: "56.25%",
                    backgroundColor: "black",
                  }}
                >
                  <MDBox
                    sx={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      bottom: 0,
                      right: 0,
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    {isPlaybackLoading ? (
                      <CircularProgress color="info" />
                    ) : (
                      <>
                        {isLive ? (
                          <JSMpegPlayer wsUrl={liveStreamUrl} />
                        ) : (
                          selectedVideoUrl && (
                            <video
                              key={selectedVideoUrl}
                              src={selectedVideoUrl}
                              controls
                              autoPlay
                              style={{ width: "100%", height: "100%" }}
                            >
                              Your browser does not support the video tag.
                            </video>
                          )
                        )}
                      </>
                    )}
                  </MDBox>
                </MDBox>
              </MDBox>
            </Card>
          </Grid>

          {/* Playback List Section */}
          <Grid item xs={12}>
            <Card>
              <MDBox pt={3} px={3}>
                <MDTypography variant="h5">Playback</MDTypography>
              </MDBox>
              <MDBox p={2}>
                <List sx={{ maxHeight: 400, overflow: "auto" }}>
                  <ListItemButton onClick={handleLiveClick} selected={isLive}>
                    <ListItemIcon>
                      <Icon color={isLive ? "success" : "inherit"}>sensors</Icon>
                    </ListItemIcon>
                    <ListItemText primary="View Live Stream" secondary="Real-time camera feed" />
                  </ListItemButton>
                  {recordings.map((rec) => (
                    <ListItemButton
                      key={rec}
                      onClick={() => handleRecordingClick(rec)}
                      selected={
                        !isLive && selectedVideoUrl?.endsWith(URL.createObjectURL(new Blob()))
                      } // Basic selection logic
                    >
                      <ListItemIcon>
                        <Icon>movie</Icon>
                      </ListItemIcon>
                      <ListItemText
                        primary="View Recording"
                        secondary={rec.replace(".mp4", "").replace(/-/g, "/")}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default CameraDetail;
