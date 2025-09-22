// frontend/src/layouts/threatlibrary/components/ThreatIntelSettings/index.js

import React, { useState, useEffect } from "react";
import { Card, Select, MenuItem } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

function ThreatIntelSettings() {
  const [interval, setInterval] = useState(4);
  const [initialInterval, setInitialInterval] = useState(4);
  const [isLoading, setIsLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", message: "" });

  const openSnackbar = ({ color, message }) => setSnackbar({ open: true, color, message });
  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  useEffect(() => {
    const fetchSettings = async () => {
      // THIS IS THE CORRECTED KEY
      const token = localStorage.getItem("authToken");
      try {
        const response = await fetch("http://localhost:5000/api/threat-intel/settings", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to fetch settings");
        const data = await response.json();
        setInterval(data.updateIntervalHours);
        setInitialInterval(data.updateIntervalHours);
      } catch (error) {
        console.error("Error fetching threat intel settings:", error);
        openSnackbar({ color: "error", message: "Could not load threat intel settings." });
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsLoading(true);
    // THIS IS THE CORRECTED KEY
    const token = localStorage.getItem("authToken");
    try {
      const response = await fetch("http://localhost:5000/api/threat-intel/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ updateIntervalHours: interval }),
      });
      if (!response.ok) throw new Error("Failed to save settings");
      const data = await response.json();
      setInitialInterval(data.updateIntervalHours);
      openSnackbar({ color: "success", message: "Threat intelligence settings saved!" });
    } catch (error) {
      console.error("Error saving threat intel settings:", error);
      openSnackbar({ color: "error", message: "Failed to save settings." });
    } finally {
      setIsLoading(false);
    }
  };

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
