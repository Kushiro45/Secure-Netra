import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  CircularProgress,
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This ensures the API call is secure (HTTPS) and handles authentication automatically.
import apiClient from "C:/Users/User/Downloads/project/testing2/Cyber-Challenge-CCTV-Cyber-Warriors/frontend/src/apiClient.js"; // Note: Adjust this path if your apiClient.js is located elsewhere
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

function LiveSecurityLog({ onAlertClick, refreshTrigger }) {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // --- REFACTORED to use apiClient for a secure, clean HTTPS request ---
    const fetchAlerts = async () => {
      setIsLoading(true);
      try {
        // Replaced the manual 'fetch' with our smart apiClient.
        // It automatically handles the HTTPS URL, auth token, headers, and error checking.
        const data = await apiClient("/api/alerts");

        // The component's specific logic (slicing the array) is fully preserved.
        setAlerts(data.slice(0, 15));
      } catch (error) {
        // The existing error handling is preserved.
        console.error("Failed to fetch alerts for dashboard:", error);
      } finally {
        // The existing loading state logic is preserved.
        setIsLoading(false);
      }
    };

    fetchAlerts();
  }, [refreshTrigger]); // The dependency on refreshTrigger is preserved.

  // All of the component's rendering logic below is completely unchanged.
  const getBadgeColor = (level) => {
    switch (level) {
      case "Critical":
        return "error";
      case "High":
        return "warning";
      case "Medium":
        return "info";
      default:
        return "light";
    }
  };

  const handleRowClick = (alert) => {
    if (alert.mitreTechniqueId) onAlertClick(alert.mitreTechniqueId);
  };

  const renderDetails = (alert) => {
    if (typeof alert.details === "string") return alert.details;
    if (alert.details?.message)
      return `${alert.details.message} Endpoint: ${alert.details.endpoint}`;
    return JSON.stringify(alert.details);
  };

  return (
    <Card>
      <MDBox pt={2} px={2}>
        <MDTypography variant="h6">Live Security Log (Most Recent)</MDTypography>
      </MDBox>
      <MDBox p={2}>
        <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
          {isLoading ? (
            <MDBox display="flex" justifyContent="center" py={5}>
              <CircularProgress />
            </MDBox>
          ) : (
            <Table>
              <TableHead sx={{ display: "table-header-group" }}>
                <TableRow>
                  <TableCell>Type</TableCell>
                  <TableCell>Details</TableCell>
                  <TableCell>Threat</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {alerts.map((alert) => (
                  <TableRow
                    key={alert.id}
                    onClick={() => handleRowClick(alert)}
                    sx={{
                      cursor: alert.mitreTechniqueId ? "pointer" : "default",
                      "&:hover": {
                        backgroundColor: alert.mitreTechniqueId
                          ? "rgba(0, 0, 0, 0.04)"
                          : "transparent",
                      },
                    }}
                  >
                    <TableCell>
                      <MDTypography variant="caption" color="text" fontWeight="medium">
                        {alert.type}
                      </MDTypography>
                    </TableCell>
                    <TableCell>{renderDetails(alert)}</TableCell>
                    <TableCell>
                      <MDBadge
                        badgeContent={alert.threatLevel}
                        color={getBadgeColor(alert.threatLevel)}
                        variant="gradient"
                        size="sm"
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </TableContainer>
      </MDBox>
    </Card>
  );
}

LiveSecurityLog.propTypes = {
  onAlertClick: PropTypes.func.isRequired,
  refreshTrigger: PropTypes.number.isRequired,
};

export default LiveSecurityLog;
