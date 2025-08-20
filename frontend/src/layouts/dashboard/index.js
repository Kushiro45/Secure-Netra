import { useState, useEffect, useCallback, useRef } from "react";
import PropTypes from "prop-types";
import JsmpegPlayer from "@cycjimmy/jsmpeg-player";

// @mui material components
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

function CameraView({ camera, onRemove }) {
  const [streamUrl, setStreamUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const videoWrapperRef = useRef(null);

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
          const errorData = await response.json();
          throw new Error(errorData.message || "Failed to start stream");
        }
        const data = await response.json();
        const wsUrl = `ws://localhost:${data.wsPort}`;
        setStreamUrl(wsUrl);
      } catch (err) {
        console.error(`Error starting stream for ${camera.name}:`, err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };
    startStreamForCamera();
  }, [camera.rtspUrl, camera.name]);

  useEffect(() => {
    let player;
    if (streamUrl && videoWrapperRef.current) {
      player = new JsmpegPlayer.Player(streamUrl, {
        canvas: videoWrapperRef.current,
        autoplay: true,
        heartbeat: 10000,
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
        position: "relative",
        width: "100%",
        height: "100%",
        backgroundColor: "#000",
        borderRadius: "0.5rem",
        overflow: "hidden",
      }}
    >
      <MDBox sx={{ position: "absolute", top: 0, right: 0, p: 1, zIndex: 2 }}>
        <IconButton onClick={() => onRemove(camera.id)} size="small" sx={{ color: "white" }}>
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
        ref={videoWrapperRef}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100%",
          height: "100%",
        }}
      />
      {isLoading && (
        <MDBox
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
          }}
        >
          <CircularProgress color="info" />
        </MDBox>
      )}
      {error && (
        <MDTypography
          color="error"
          sx={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            textAlign: "center",
            width: "90%",
          }}
        >
          Stream Error: <br /> {error}
        </MDTypography>
      )}
    </MDBox>
  );
}

CameraView.propTypes = {
  camera: PropTypes.shape({
    id: PropTypes.number.isRequired,
    name: PropTypes.string.isRequired,
    rtspUrl: PropTypes.string.isRequired,
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
};

function Dashboard() {
  const [cameras, setCameras] = useState([]);
  const [open, setOpen] = useState(false);
  const [newCameraName, setNewCameraName] = useState("");
  const [newCameraUrl, setNewCameraUrl] = useState("");
  const [fullscreenCamera, setFullscreenCamera] = useState(null);

  useEffect(() => {
    const savedCameras = localStorage.getItem("nvrCameras");
    if (savedCameras) setCameras(JSON.parse(savedCameras));
  }, []);

  useEffect(() => {
    localStorage.setItem("nvrCameras", JSON.stringify(cameras));
  }, [cameras]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setNewCameraName("");
    setNewCameraUrl("");
  };

  const handleAddCamera = () => {
    if (newCameraName && newCameraUrl) {
      setCameras((prevCameras) => [
        ...prevCameras,
        { id: Date.now(), name: newCameraName, rtspUrl: newCameraUrl },
      ]);
      handleClose();
    }
  };

  const handleRemoveCamera = useCallback((id) => {
    setCameras((prevCameras) => prevCameras.filter((camera) => camera.id !== id));
  }, []);

  const handleRemoveFromFullscreen = (id) => {
    handleRemoveCamera(id);
    setFullscreenCamera(null);
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        {fullscreenCamera ? (
          <MDBox
            sx={{
              position: "fixed",
              top: 0,
              left: 0,
              width: "100vw",
              height: "100vh",
              backgroundColor: "rgba(0, 0, 0, 0.9)",
              zIndex: 1201,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              p: 4,
            }}
          >
            {/* --- THIS IS THE MODIFIED BUTTON --- */}
            <IconButton
              onClick={() => setFullscreenCamera(null)}
              sx={{
                position: "absolute",
                top: "2rem",
                right: "2rem",
                color: "white",
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "saturate(200%) blur(30px)", // Frosted glass effect
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.3)",
                },
              }}
            >
              <Icon fontSize="large">arrow_back</Icon>
            </IconButton>
            <MDBox sx={{ width: "100%", height: "100%", maxWidth: "1600px" }}>
              <CameraView camera={fullscreenCamera} onRemove={handleRemoveFromFullscreen} />
            </MDBox>
          </MDBox>
        ) : (
          <>
            <MDBox mb={3} display="flex" justifyContent="flex-end">
              <Button
                variant="contained"
                color="info"
                startIcon={<Icon>add</Icon>}
                onClick={handleOpen}
              >
                Add Camera
              </Button>
            </MDBox>
            <Grid container spacing={3}>
              {cameras.length > 0 ? (
                cameras.map((camera) => (
                  <Grid item xs={12} md={6} lg={4} key={camera.id}>
                    <MDBox
                      onClick={() => setFullscreenCamera(camera)}
                      sx={{
                        cursor: "pointer",
                        height: "100%",
                        paddingTop: "56.25%",
                        position: "relative",
                      }}
                    >
                      <MDBox
                        sx={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                        }}
                      >
                        <CameraView camera={camera} onRemove={handleRemoveCamera} />
                      </MDBox>
                    </MDBox>
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <MDTypography align="center" color="textSecondary">
                    No cameras added yet. Click &apos;Add Camera&apos; to get started.
                  </MDTypography>
                </Grid>
              )}
            </Grid>
          </>
        )}
      </MDBox>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add a New Camera</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Enter a name for your camera and its full RTSP stream URL.
          </DialogContentText>
          <TextField
            autoFocus
            margin="dense"
            id="name"
            label="Camera Name"
            type="text"
            fullWidth
            variant="standard"
            value={newCameraName}
            onChange={(e) => setNewCameraName(e.target.value)}
          />
          <TextField
            margin="dense"
            id="url"
            label="RTSP URL"
            placeholder="rtsp://username:password@ip_address/stream"
            type="text"
            fullWidth
            variant="standard"
            value={newCameraUrl}
            onChange={(e) => setNewCameraUrl(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose}>Cancel</Button>
          <Button onClick={handleAddCamera}>Add</Button>
        </DialogActions>
      </Dialog>
      <Footer />
    </DashboardLayout>
  );
}

export default Dashboard;
