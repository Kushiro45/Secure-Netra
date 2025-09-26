// frontend/src/layouts/dashboard/index.js

import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom"; // 1. IMPORT Link for navigation
import apiClient from "apiClient";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogContentText from "@mui/material/DialogContentText";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Icon from "@mui/material/Icon";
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
  // 2. REMOVED fullscreenCamera state, as we are navigating to a new page instead
  // const [fullscreenCamera, setFullscreenCamera] = useState(null);

  const { showNotification, fetchSecurityAlerts } = useNotification();

  const fetchCameras = useCallback(async () => {
    try {
      const data = await apiClient("/api/cameras");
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
      const newCameraData = { name: newCameraName, rtspUrl: newCameraUrl };
      try {
        const addedCamera = await apiClient("/api/cameras", {
          method: "POST",
          body: JSON.stringify(newCameraData),
        });
        setCameras((prevCameras) => [...prevCameras, addedCamera]);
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
      // Find the camera to get its name for the notification before deleting
      const cameraToRemove = cameras.find((c) => c.id === id);
      if (!cameraToRemove) {
        console.error("Attempted to remove a camera that does not exist in the state.");
        return;
      }
      try {
        await apiClient(`/api/cameras/${id}`, {
          method: "DELETE",
        });
        // Refetch cameras from the server to ensure UI is perfectly in sync
        fetchCameras();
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
    [cameras, showNotification, fetchCameras] // Added fetchCameras to dependency array
  );

  // 3. REMOVED handleRemoveFromFullscreen as it's no longer needed

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        {/* 4. REMOVED the entire fullscreenCamera ternary logic */}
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
            {cameras.map((camera) => (
              <Grid item xs={12} md={6} lg={4} key={camera.id}>
                {/* 5. WRAPPED the CameraView in a Link component */}
                <Link to={`/camera/${camera.id}`} style={{ textDecoration: "none" }}>
                  <CameraView camera={camera} onRemove={() => handleRemoveCamera(camera.id)} />
                </Link>
              </Grid>
            ))}
          </Grid>
          <MDBox mt={4.5}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <CameraHealth />
              </Grid>
            </Grid>
          </MDBox>
        </>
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
