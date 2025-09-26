import React from "react";
import PropTypes from "prop-types";
import { Card, Grid, Icon, Divider } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DefaultDoughnutChart from "examples/Charts/DoughnutCharts/DefaultDoughnutChart";

function CameraHealthPanel({ healthData }) {
  const chart = {
    labels: ["Online", "Offline"],
    datasets: {
      label: "Camera Status",
      backgroundColors: ["success", "error"],
      data: [healthData.online, healthData.offline],
    },
  };

  return (
    <Card sx={{ height: "100%" }}>
      <MDBox p={2}>
        <Grid container spacing={2}>
          <Grid item xs={12} md={5}>
            <DefaultDoughnutChart
              icon={{ color: "info", component: "videocam" }}
              title="Camera Status"
              chart={chart}
              height="150px"
            />
          </Grid>
          <Grid item xs={12} md={7}>
            <MDTypography variant="h6">Offline Cameras</MDTypography>
            <Divider />
            <MDBox sx={{ maxHeight: "150px", overflowY: "auto" }}>
              {healthData.offlineCameras && healthData.offlineCameras.length > 0 ? (
                healthData.offlineCameras.map((cam) => (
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
                <MDTypography variant="body2" color="text">
                  All cameras are online.
                </MDTypography>
              )}
            </MDBox>
          </Grid>
        </Grid>
      </MDBox>
    </Card>
  );
}

CameraHealthPanel.propTypes = {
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

export default CameraHealthPanel;
