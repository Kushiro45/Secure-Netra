// frontend/src/layouts/cameradetail/components/InteractiveTimeline.js

import React from "react";
import PropTypes from "prop-types";
import { Chrono } from "react-chrono";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// A small component to render the details inside a timeline card
function TimelineEvent({ time, recordingFile, onClick }) {
  return (
    <MDBox
      display="flex"
      justifyContent="space-between"
      alignItems="center"
      p={1}
      onClick={() => onClick(recordingFile)}
      // --- THIS IS THE CORRECTED SECTION ---
      sx={{
        cursor: "pointer",
        "&:hover": { backgroundColor: "action.hover", borderRadius: "8px" },
      }}
    >
      <MDBox display="flex" alignItems="center">
        <Icon color="info" sx={{ mr: 1 }}>
          videocam
        </Icon>
        <MDTypography variant="button" fontWeight="medium">
          Recording Captured
        </MDTypography>
      </MDBox>
      <MDTypography variant="caption" color="text">
        {time}
      </MDTypography>
    </MDBox>
  );
}

TimelineEvent.propTypes = {
  time: PropTypes.string.isRequired,
  recordingFile: PropTypes.string.isRequired,
  onClick: PropTypes.func.isRequired,
};

function InteractiveTimeline({ recordings, onRecordingClick }) {
  // Logic to parse recording filenames and format them for the timeline
  const timelineItems = recordings.map((rec) => {
    // Example filename: 2025-09-27_13-14-38.mp4
    const parts = rec.replace(".mp4", "").split("_");
    const timePart = parts[1].replace(/-/g, ":"); // "13:14:38"
    return {
      title: timePart, // Used for the dot on the timeline
      cardSubtitle: `File: ${rec}`,
      recordingFile: rec,
    };
  });

  return (
    <Card sx={{ mt: 3, height: "100%" }}>
      <MDBox p={2}>
        <MDTypography variant="h5">Event Timeline</MDTypography>
        <MDTypography variant="body2" color="text">
          Click an event to play the recording.
        </MDTypography>
      </MDBox>
      <MDBox p={2} sx={{ minHeight: "300px" }}>
        {timelineItems.length > 0 ? (
          <Chrono
            items={timelineItems}
            mode="VERTICAL"
            cardHeight={50}
            theme={{
              primary: "#1A73E8",
              secondary: "white",
              cardBgColor: "white",
              cardForeColor: "black",
            }}
            hideControls
            lineWidth={3}
            fontSizes={{
              title: "0.8rem",
            }}
          >
            {timelineItems.map((item) => (
              <TimelineEvent
                key={item.recordingFile}
                time={item.title}
                recordingFile={item.recordingFile}
                onClick={onRecordingClick}
              />
            ))}
          </Chrono>
        ) : (
          <MDTypography variant="body2" color="text" textAlign="center" mt={4}>
            No recorded events found for this camera.
          </MDTypography>
        )}
      </MDBox>
    </Card>
  );
}

InteractiveTimeline.propTypes = {
  recordings: PropTypes.arrayOf(PropTypes.string).isRequired,
  onRecordingClick: PropTypes.func.isRequired,
};

export default InteractiveTimeline;
