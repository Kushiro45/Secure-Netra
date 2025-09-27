// frontend/src/layouts/cameradetail/components/FirmwarePanel.js

import React, { useState, useRef } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Button from "@mui/material/Button";
import Icon from "@mui/material/Icon";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";

function FirmwarePanel() {
  const [status, setStatus] = useState("idle"); // idle, checking, success, error
  const [message, setMessage] = useState("Current Version: 1.2.5-20241026");
  const fileInputRef = useRef(null);

  const handleCheckForUpdate = () => {
    setStatus("checking");
    setMessage("Checking for available firmware updates online...");
    setTimeout(() => {
      setStatus("success");
      setMessage("Your firmware is up to date. Version: 1.2.5-20241026");
    }, 2500); // Simulate network delay
  };

  const handleManualUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file && file.name) {
      setStatus("checking");
      setMessage(`Uploading firmware file: ${file.name}...`);
      setTimeout(() => {
        setStatus("success");
        setMessage(`Successfully updated firmware from ${file.name}.`);
      }, 3000); // Simulate upload and install delay
    }
  };

  const renderStatusAlert = () => {
    switch (status) {
      case "checking":
        return (
          <MDAlert color="info" sx={{ mt: 2 }}>
            <MDTypography variant="body2" color="white">
              {message}
            </MDTypography>
          </MDAlert>
        );
      case "success":
        return (
          <MDAlert color="success" sx={{ mt: 2 }}>
            <MDTypography variant="body2" color="white">
              {message}
            </MDTypography>
          </MDAlert>
        );
      // --- FIX: Default alert now has a solid background and white text ---
      default:
        return (
          <MDAlert color="info" sx={{ mt: 2 }}>
            <MDTypography variant="body2" color="white">
              {message}
            </MDTypography>
          </MDAlert>
        );
    }
  };

  return (
    <Card>
      <MDBox p={2}>
        <MDTypography variant="h5" sx={{ mb: 2 }}>
          Firmware Management
        </MDTypography>
        {renderStatusAlert()}
        <MDBox mt={2} display="flex" justifyContent="space-between" alignItems="center">
          {/* --- FIX: Changed variant to "text" to match the screenshot --- */}
          <Button
            variant="text"
            color="dark"
            onClick={handleCheckForUpdate}
            disabled={status === "checking"}
            startIcon={
              status === "checking" ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <Icon>cloud_download</Icon>
              )
            }
          >
            Check for Updates
          </Button>
          {/* --- FIX: Changed variant to "contained" for better visibility --- */}
          <Button
            variant="contained"
            color="light"
            onClick={handleManualUploadClick}
            disabled={status === "checking"}
            startIcon={<Icon>upload_file</Icon>}
          >
            Manual Upload
          </Button>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            style={{ display: "none" }}
            accept=".bin,.fw" // Example file types
          />
        </MDBox>
      </MDBox>
    </Card>
  );
}

export default FirmwarePanel;
