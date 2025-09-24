import React, { useState, useEffect } from "react";
import { Card, Select, MenuItem } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This ensures all API calls are consistent, secure, and use the HTTPS endpoint.
import apiClient from "C:/Users/User/Downloads/project/testing2/Cyber-Challenge-CCTV-Cyber-Warriors/frontend/src/apiClient.js"; // Note: Adjust this path if your apiClient.js is located elsewhere
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

function ThreatIntelSettings() {
  const [interval, setInterval] = useState(4);
  const [initialInterval, setInitialInterval] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", message: "" });

  const openSnackbar = ({ color, message }) => setSnackbar({ open: true, color, message });
  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    // --- REFACTORED to use apiClient for a secure GET request ---
    const fetchSettings = async () => {
      try {
        // Replaced manual fetch with our smart apiClient for a secure, authenticated request.
        const data = await apiClient("/api/threat-intel/settings");

        // All existing state-setting logic is preserved to ensure UI works correctly.
        setInterval(data.updateIntervalHours);
        setInitialInterval(data.updateIntervalHours);
      } catch (error) {
        // Existing error handling is preserved.
        console.error("Error fetching threat intel settings:", error);
        openSnackbar({ color: "error", message: "Could not load threat intel settings." });
      }
    };
    fetchSettings();
  }, []);

  // --- REFACTORED to use apiClient for a secure PUT request ---
  const handleSave = async () => {
    setIsLoading(true);
    try {
      // Replaced manual fetch with our smart apiClient for a secure, authenticated request.
      const data = await apiClient("/api/threat-intel/settings", {
        method: "PUT",
        body: JSON.stringify({ updateIntervalHours: interval }),
      });
      // This critical logic that keeps the "Save" button disabled after success is preserved.
      setInitialInterval(data.updateIntervalHours);
      openSnackbar({ color: "success", message: "Threat intelligence settings saved!" });
    } catch (error) {
      // Existing error handling is preserved.
      console.error("Error saving threat intel settings:", error);
      openSnackbar({ color: "error", message: "Failed to save settings." });
    } finally {
      // Existing loading state logic is preserved.
      setIsLoading(false);
    }
  };

  // The component's JSX (visual structure) is completely unchanged.
  return (
    <Card>
      <MDBox p={3}>
        <MDTypography variant="h5">Threat Intelligence Settings</MDTypography>
        <MDTypography variant="body2" color="text" mt={1} mb={2}>
          Configure how often the system updates its IP blocklist from global threat feeds.
        </MDTypography>
        <MDBox display="flex" alignItems="center" gap={2}>
          <MDTypography variant="button" fontWeight="medium">
            Update Interval:
          </MDTypography>
          <Select
            value={interval}
            onChange={(e) => setInterval(e.target.value)}
            sx={{ minWidth: 120, height: 40 }}
          >
            <MenuItem value={1}>1 Hour</MenuItem>
            <MenuItem value={2}>2 Hours</MenuItem>
            <MenuItem value={4}>4 Hours</MenuItem>
            <MenuItem value={8}>8 Hours</MenuItem>
            <MenuItem value={24}>24 Hours</MenuItem>
          </Select>
          <MDButton
            variant="gradient"
            color="info"
            onClick={handleSave}
            disabled={isLoading || interval === initialInterval}
          >
            {isLoading ? "Saving..." : "Save"}
          </MDButton>
        </MDBox>
      </MDBox>
      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="Threat Intelligence"
        content={snackbar.message}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </Card>
  );
}

export default ThreatIntelSettings;
