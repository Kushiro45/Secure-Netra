import React from "react";
import PropTypes from "prop-types";
import { Card, Icon, Divider } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDProgress from "components/MDProgress";

function CameraHealthSummary({ healthData }) {
  const { online, offline, offlineCameras } = healthData;
  const totalCameras = online + offline;
  const onlinePercentage = totalCameras > 0 ? (online / totalCameras) * 100 : 100;

  // Determine the color of the progress bar based on camera health
  let progressColor = "success";
  if (onlinePercentage < 90) progressColor = "warning";
  if (onlinePercentage < 70) progressColor = "error";

  return (
    <Card sx={{ height: "100%" }}>
      <MDBox p={2}>
        <MDTypography variant="h6">Camera System Status</MDTypography>
      </MDBox>
      <Divider />
      <MDBox p={2}>
        <MDBox display="flex" justifyContent="space-between" alignItems="center" mb={1}>
          <MDTypography variant="h4" fontWeight="bold">
            {online} / {totalCameras}
          </MDTypography>
          <MDTypography variant="body2" color="text">
            Cameras Online
          </MDTypography>
        </MDBox>

        <MDProgress value={onlinePercentage} color={progressColor} variant="gradient" />

        <MDTypography variant="h6" mt={3} mb={1}>
          Offline Cameras
        </MDTypography>
        <MDBox sx={{ minHeight: "80px", maxHeight: "150px", overflowY: "auto" }}>
          {offline > 0 ? (
            offlineCameras.map((cam) => (
              <MDBox key={cam.name} display="flex" alignItems="center" mb={1}>
                <Icon color="error" fontSize="small">
                  videocam_off
                </Icon>
                <MDTypography variant="button" fontWeight="medium" ml={1}>
                  {cam.name}
                </MDTypography>
              </MDBox>
            ))
          ) : (
            <MDBox display="flex" alignItems="center" mt={2}>
              <Icon color="success" fontSize="small">
                check_circle
              </Icon>
              <MDTypography variant="button" color="text" ml={1}>
                All cameras are online.
              </MDTypography>
            </MDBox>
          )}
        </MDBox>
      </MDBox>
    </Card>
  );
}

CameraHealthSummary.propTypes = {
  healthData: PropTypes.shape({
    online: PropTypes.number,
    offline: PropTypes.number,
    offlineCameras: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string,
      })
    ),
  }).isRequired,
};

export default CameraHealthSummary;
