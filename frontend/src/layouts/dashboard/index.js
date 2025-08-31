// frontend/src/layouts/dashboard/index.js

import { useState, useEffect, useCallback } from "react";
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
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import CameraView from "layouts/dashboard/components/CameraView";
import CameraHealth from "layouts/dashboard/components/CameraHealth";
import { useNotification } from "context/NotificationContext";

function Dashboard() {
  const [cameras, setCameras] = useState([]);
  const [open, setOpen] = useState(false);
  const [newCameraName, setNewCameraName] = useState("");
  const [newCameraUrl, setNewCameraUrl] = useState("");
  const [fullscreenCamera, setFullscreenCamera] = useState(null);

  const { showNotification, fetchSecurityAlerts } = useNotification();

  const getToken = () => localStorage.getItem("authToken");

  const fetchCameras = useCallback(async () => {
    try {
      const response = await fetch("http://localhost:5000/api/cameras", {
        headers: { Authorization: `Bearer ${getToken()}` },
      });
      if (!response.ok) throw new Error("Failed to fetch cameras.");
      const data = await response.json();
      setCameras(data);
    } catch (error) {
      console.error("Error fetching cameras:", error);
    }
  }, []);

  useEffect(() => {
    fetchCameras();
    fetchSecurityAlerts();
  }, [fetchCameras, fetchSecurityAlerts]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setOpen(false);
    setNewCameraName("");
    setNewCameraUrl("");
  };

  const handleAddCamera = async () => {
    if (newCameraName && newCameraUrl) {
      const newCamera = { id: Date.now(), name: newCameraName, rtspUrl: newCameraUrl };
      try {
        const response = await fetch("http://localhost:5000/api/cameras", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
          body: JSON.stringify(newCamera),
        });
        if (!response.ok) throw new Error("Failed to add camera.");
        setCameras((prevCameras) => [...prevCameras, newCamera]);
        showNotification({
          color: "success",
          icon: "add_to_queue",
          title: "Camera Added",
          content: `Successfully added camera '${newCameraName}'.`,
        });
        handleClose();
      } catch (error) {
        showNotification({
          color: "error",
          icon: "error",
          title: "Error",
          content: "Failed to add camera.",
        });
        console.error("Error adding camera:", error);
      }
    }
  };

  const handleRemoveCamera = useCallback(
    async (id) => {
      const cameraToRemove = cameras.find((c) => c.id === id);
      try {
        const response = await fetch(`http://localhost:5000/api/cameras/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${getToken()}` },
        });
        if (!response.ok) throw new Error("Failed to remove camera.");
        setCameras((prevCameras) => prevCameras.filter((camera) => camera.id !== id));
        showNotification({
          color: "info",
          icon: "delete",
          title: "Camera Removed",
          content: `Camera '${cameraToRemove.name}' has been removed.`,
        });
      } catch (error) {
        showNotification({
          color: "error",
          icon: "error",
          title: "Error",
          content: "Failed to remove camera.",
        });
        console.error("Error removing camera:", error);
      }
    },
    [cameras, showNotification]
  );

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
              zIndex: 1301,
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              p: 4,
            }}
          >
            <IconButton
              onClick={() => setFullscreenCamera(null)}
              sx={{
                position: "absolute",
                top: "2rem",
                right: "2rem",
                color: "white",
                backgroundColor: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "saturate(200%) blur(30px)",
                "&:hover": {
                  backgroundColor: "rgba(255, 255, 255, 0.3)",
                },
                zIndex: 10,
              }}
            >
              <Icon fontSize="large">close</Icon>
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
                    <MDBox onClick={() => setFullscreenCamera(camera)} sx={{ cursor: "pointer" }}>
                      <CameraView camera={camera} onRemove={handleRemoveCamera} />
                    </MDBox>
                  </Grid>
                ))
              ) : (
                <Grid item xs={12}>
                  <MDTypography
                    variant="button"
                    color="text"
                    fontWeight="light"
                    textAlign="center"
                    width="100%"
                  >
                    No cameras added yet. Click &apos;Add Camera&apos; to get started.
                  </MDTypography>
                </Grid>
              )}
            </Grid>
            <MDBox mt={4.5}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <CameraHealth />
                </Grid>
              </Grid>
            </MDBox>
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
            label="Camera Name"
            type="text"
            fullWidth
            variant="standard"
            value={newCameraName}
            onChange={(e) => setNewCameraName(e.target.value)}
          />
          <TextField
            margin="dense"
            label="RTSP URL"
            placeholder="rtsp://localhost:8554/cam1"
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
