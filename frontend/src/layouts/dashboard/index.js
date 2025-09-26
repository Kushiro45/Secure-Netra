import { useState, useEffect, useCallback } from "react";
import apiClient from "apiClient";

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

// Material Dashboard 2 React components
import MDTypography from "components/MDTypography";
import MDBox from "components/MDBox";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

// Dashboard specific components
import CameraView from "layouts/dashboard/components/CameraView";
import CameraHealth from "layouts/dashboard/components/CameraHealth";

// Custom Hooks
import { useNotification } from "context/NotificationContext";

function Dashboard() {
  const [cameras, setCameras] = useState([]);
  const [open, setOpen] = useState(false);
  const [newCameraName, setNewCameraName] = useState("");
  const [newCameraUrl, setNewCameraUrl] = useState("");
  const [fullscreenCamera, setFullscreenCamera] = useState(null);

  const [stats, setStats] = useState({
    camerasOnline: 0,
    camerasTotal: 0,
    attacksDetected: 0,
    failedLogins: 0,
  });

  const { showNotification, fetchSecurityAlerts, securityAlertCount } = useNotification();

  const fetchCamerasAndStats = useCallback(async () => {
    try {
      const camerasData = await apiClient("/api/cameras");
      setCameras(camerasData);
      setStats((prev) => ({ ...prev, camerasTotal: camerasData.length }));

      const dashboardStats = await apiClient("/api/dashboard-stats");
      setStats((prev) => ({ ...prev, failedLogins: dashboardStats.failedLogins24h || 0 }));
    } catch (error) {
      console.error("Error fetching initial data:", error);
    }
  }, []);

  useEffect(() => {
    fetchCamerasAndStats();
    const intervalId = setInterval(fetchCamerasAndStats, 10000);
    return () => clearInterval(intervalId);
  }, [fetchCamerasAndStats]);

  useEffect(() => {
    fetchSecurityAlerts();
  }, [fetchSecurityAlerts]);

  useEffect(() => {
    setStats((prevStats) => ({
      ...prevStats,
      attacksDetected: securityAlertCount,
    }));
  }, [securityAlertCount]);

  const handleHealthUpdate = useCallback((onlineCount) => {
    setStats((prev) => ({ ...prev, camerasOnline: onlineCount }));
  }, []);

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
        await apiClient("/api/cameras", {
          method: "POST",
          body: JSON.stringify(newCameraData),
        });
        showNotification({
          color: "success",
          icon: "add_to_queue",
          title: "Camera Added",
          content: `Successfully added camera '${newCameraName}'.`,
        });
        handleClose();
        fetchCamerasAndStats(); // Immediately refresh total cameras and stats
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
      if (!cameraToRemove) return;

      try {
        await apiClient(`/api/cameras/${id}`, { method: "DELETE" });
        showNotification({
          color: "info",
          icon: "delete",
          title: "Camera Removed",
          content: `Camera '${cameraToRemove.name}' has been removed.`,
        });
        fetchCamerasAndStats(); // Immediately refresh total cameras and stats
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
    [cameras, showNotification, fetchCamerasAndStats]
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
                "&:hover": { backgroundColor: "rgba(255, 255, 255, 0.3)" },
                zIndex: 10,
              }}
            >
              <Icon fontSize="large">close</Icon>
            </IconButton>
            <MDBox sx={{ width: "100%", height: "100%", maxWidth: "1600px" }}>
              <CameraView
                camera={fullscreenCamera}
                onRemove={() => handleRemoveFromFullscreen(fullscreenCamera.id)}
              />
            </MDBox>
          </MDBox>
        ) : (
          <>
            <MDBox mb={3}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6} lg={3}>
                  <MDBox mb={1.5}>
                    <ComplexStatisticsCard
                      color="info"
                      icon="videocam"
                      title="Cameras Online"
                      count={`${stats.camerasOnline} / ${stats.camerasTotal}`}
                      percentage={{ color: "success", amount: "", label: "System feed status" }}
                    />
                  </MDBox>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                  <MDBox mb={1.5}>
                    <ComplexStatisticsCard
                      color="error"
                      icon="dangerous"
                      title="Attacks Detected"
                      count={stats.attacksDetected}
                      percentage={{
                        color: "error",
                        amount: "",
                        label: "Real-time security alerts",
                      }}
                    />
                  </MDBox>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                  <MDBox mb={1.5}>
                    <ComplexStatisticsCard
                      color="warning"
                      icon="login"
                      title="Failed Logins (24h)"
                      count={stats.failedLogins}
                      percentage={{
                        color: "secondary",
                        amount: "",
                        label: "Potential brute-force activity",
                      }}
                    />
                  </MDBox>
                </Grid>
                <Grid item xs={12} md={6} lg={3}>
                  <MDBox mb={1.5}>
                    <ComplexStatisticsCard
                      color="success"
                      icon="shield"
                      title="System Health"
                      count="Nominal"
                      percentage={{ color: "secondary", amount: "", label: "All services running" }}
                    />
                  </MDBox>
                </Grid>
              </Grid>
            </MDBox>

            <MDBox mb={3} display="flex" justifyContent="space-between" alignItems="center">
              <MDTypography variant="h5">Live Camera Feeds</MDTypography>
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
                  <MDBox onClick={() => setFullscreenCamera(camera)} sx={{ cursor: "pointer" }}>
                    <CameraView camera={camera} onRemove={() => handleRemoveCamera(camera.id)} />
                  </MDBox>
                </Grid>
              ))}
            </Grid>
            <MDBox mt={4.5}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <CameraHealth onHealthUpdate={handleHealthUpdate} />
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
