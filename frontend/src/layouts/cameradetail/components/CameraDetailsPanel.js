// frontend/src/layouts/cameradetail/components/CameraDetailsPanel.js

import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// API Client
import apiClient from "apiClient";

// A small, reusable component to create the new card style
function DetailItem({ icon, title, value, color = "info" }) {
  return (
    <MDBox
      display="flex"
      alignItems="center"
      p={1.5}
      sx={{
        border: ({ borders: { borderWidth, borderColor } }) =>
          `${borderWidth[1]} solid ${borderColor}`,
        borderRadius: "0.75rem",
      }}
    >
      <MDBox
        display="grid"
        justifyContent="center"
        alignItems="center"
        bgColor={color}
        color="white"
        width="3rem"
        height="3rem"
        shadow="md"
        borderRadius="lg"
        variant="gradient"
      >
        <Icon fontSize="default">{icon}</Icon>
      </MDBox>
      <MDBox ml={2} lineHeight={1}>
        <MDTypography variant="button" color="text" fontWeight="regular">
          {title}
        </MDTypography>
        <MDTypography variant="h6" fontWeight="bold">
          {value}
        </MDTypography>
      </MDBox>
    </MDBox>
  );
}

DetailItem.propTypes = {
  icon: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  color: PropTypes.oneOf(["info", "success", "warning", "error", "dark"]),
};

DetailItem.defaultProps = {
  color: "info",
};

function CameraDetailsPanel({ camera }) {
  const [cameraHealth, setCameraHealth] = useState(null);

  // --- THIS IS THE FIX ---
  // If the camera object hasn't been loaded yet, don't render anything.
  if (!camera) {
    return null;
  }

  useEffect(() => {
    const fetchHealthData = async () => {
      try {
        const allHealthStatuses = await apiClient("/api/cameras/status");
        const currentCameraStatus = allHealthStatuses.find((status) => status.name === camera.name);
        setCameraHealth(currentCameraStatus);
      } catch (error) {
        console.error("Failed to fetch camera health status:", error);
        setCameraHealth(null);
      }
    };

    fetchHealthData();
    const intervalId = setInterval(fetchHealthData, 5000);
    return () => clearInterval(intervalId);
  }, [camera.name]);

  // DATA PREPARATION
  const isSecure = camera.rtspUrl.startsWith("rtsps://");
  const isOnline = cameraHealth && cameraHealth.status === "online";

  const statusValue = cameraHealth?.status?.toUpperCase() || "OFFLINE";
  const uptimeValue = cameraHealth?.uptime || "N/A";
  const resolutionValue =
    cameraHealth?.resolution && cameraHealth?.fps
      ? `${cameraHealth.resolution} @ ${cameraHealth.fps}fps`
      : "N/A";
  const pingValue = cameraHealth?.responseTime ? `${cameraHealth.responseTime} ms` : "N/A";
  const protocolValue = isSecure ? "RTSPS" : "RTSP";

  return (
    <Card>
      <MDBox p={2}>
        <MDTypography variant="h5" sx={{ mb: 2 }}>
          Camera Details
        </MDTypography>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <DetailItem
              icon="wifi"
              title="Status"
              value={statusValue}
              color={isOnline ? "success" : "error"}
            />
          </Grid>
          <Grid item xs={12}>
            <DetailItem icon="timer" title="Uptime" value={uptimeValue} color="dark" />
          </Grid>
          <Grid item xs={12}>
            <DetailItem
              icon="aspect_ratio"
              title="Resolution"
              value={resolutionValue}
              color="info"
            />
          </Grid>
          <Grid item xs={12}>
            <DetailItem icon="swap_horiz" title="Ping" value={pingValue} color="info" />
          </Grid>
          <Grid item xs={12}>
            <DetailItem
              icon="lock"
              title="Protocol"
              value={protocolValue}
              color={isSecure ? "success" : "error"}
            />
          </Grid>
        </Grid>
      </MDBox>
    </Card>
  );
}

CameraDetailsPanel.propTypes = {
  camera: PropTypes.shape({
    name: PropTypes.string,
    rtspUrl: PropTypes.string,
  }),
};

CameraDetailsPanel.defaultProps = {
  camera: null,
};

export default CameraDetailsPanel;
