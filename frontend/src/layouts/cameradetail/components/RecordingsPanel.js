// frontend/src/layouts/cameradetail/components/RecordingsPanel.js

import React from "react";
import PropTypes from "prop-types";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Divider from "@mui/material/Divider";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Helper function to format the recording filename into a readable date/time
const formatRecordingName = (filename) => {
  try {
    // Example: 2025-09-27_13-14-38.mp4
    const parts = filename.replace(".mp4", "").split("_");
    const datePart = parts[0];
    const timePart = parts[1].replace(/-/g, ":");
    return `${datePart} ${timePart}`;
  } catch (e) {
    return filename; // Fallback to raw filename on error
  }
};

function RecordingsPanel({ recordings, isLive, onLiveClick, onRecordingClick }) {
  return (
    <Card>
      <MDBox p={2}>
        <MDTypography variant="h5">Playback</MDTypography>
      </MDBox>

      {/* Live Stream Button */}
      <MDBox
        component="li"
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        px={2}
        py={1.5}
        onClick={onLiveClick}
        sx={{
          cursor: "pointer",
          backgroundColor: isLive ? "action.selected" : "transparent",
          "&:hover": { backgroundColor: "action.hover" },
        }}
      >
        <MDBox display="flex" alignItems="center">
          <MDBox
            display="grid"
            justifyContent="center"
            alignItems="center"
            bgColor="success"
            color="white"
            width="2.5rem"
            height="2.5rem"
            shadow="md"
            borderRadius="lg"
            variant="gradient"
          >
            <Icon>sensors</Icon>
          </MDBox>
          <MDBox ml={2} lineHeight={1}>
            <MDTypography variant="h6">View Live Stream</MDTypography>
            <MDTypography variant="caption" color="text">
              Real-time camera feed
            </MDTypography>
          </MDBox>
        </MDBox>
      </MDBox>

      <Divider />

      {/* Scrollable list of recordings */}
      <MDBox sx={{ maxHeight: "400px", overflowY: "auto" }}>
        {recordings.length > 0 ? (
          recordings.map((rec) => (
            <MDBox
              key={rec}
              component="li"
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              px={2}
              py={1.5}
              onClick={() => onRecordingClick(rec)}
              sx={{
                cursor: "pointer",
                "&:hover": { backgroundColor: "action.hover" },
              }}
            >
              <MDBox display="flex" alignItems="center">
                <MDBox
                  display="grid"
                  justifyContent="center"
                  alignItems="center"
                  bgColor="dark"
                  color="white"
                  width="2.5rem"
                  height="2.5rem"
                  shadow="md"
                  borderRadius="lg"
                  variant="gradient"
                >
                  <Icon>movie</Icon>
                </MDBox>
                <MDBox ml={2} lineHeight={1}>
                  <MDTypography variant="h6">View Recording</MDTypography>
                  <MDTypography variant="caption" color="text">
                    {formatRecordingName(rec)}
                  </MDTypography>
                </MDBox>
              </MDBox>
            </MDBox>
          ))
        ) : (
          <MDBox p={2}>
            <MDTypography variant="body2" color="text" textAlign="center">
              No recordings available.
            </MDTypography>
          </MDBox>
        )}
      </MDBox>
    </Card>
  );
}

RecordingsPanel.propTypes = {
  recordings: PropTypes.arrayOf(PropTypes.string).isRequired,
  isLive: PropTypes.bool.isRequired,
  onLiveClick: PropTypes.func.isRequired,
  onRecordingClick: PropTypes.func.isRequired,
};

export default RecordingsPanel;
