import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This will be used for the initial secure HTTPS fetch.
import apiClient from "C:/Users/User/Downloads/project/testing2/Cyber-Challenge-CCTV-Cyber-Warriors/frontend/src/apiClient.js"; // Note: Adjust path if your apiClient.js is located elsewhere
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

// This is the component that renders the table of alerts.
// It is a "dumb" component that just displays data and is UNCHANGED.
function SecurityAlertsPanel({ alerts }) {
  const getBadgeColor = (level) => {
    switch (level) {
      case "High":
        return "error";
      case "Medium":
        return "warning";
      case "Low":
        return "info";
      default:
        return "secondary";
    }
  };

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead sx={{ display: "table-header-group" }}>
          <TableRow>
            <TableCell>Timestamp</TableCell>
            <TableCell>Type</TableCell>
            <TableCell sx={{ width: "40%" }}>Details</TableCell>
            <TableCell>Source IP</TableCell>
            <TableCell>Threat Level</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <TableRow key={alert.id}>
                <TableCell>{new Date(alert.timestamp).toLocaleString()}</TableCell>
                <TableCell>{alert.type}</TableCell>
                <TableCell>
                  {alert.type === "Honeypot Triggered" && typeof alert.details === "object" ? (
                    <MDBox sx={{ fontSize: "0.875rem" }}>
                      <MDTypography variant="inherit" color="error" fontWeight="bold">
                        {alert.details.message}
                      </MDTypography>
                      <MDTypography variant="inherit">
                        Endpoint: {alert.details.endpoint}
                      </MDTypography>
                    </MDBox>
                  ) : alert.details?.attemptedUsername ? (
                    `Attempted Login for User: ${alert.details.attemptedUsername}`
                  ) : typeof alert.details === "string" ? (
                    alert.details
                  ) : (
                    JSON.stringify(alert.details)
                  )}
                </TableCell>
                <TableCell>{alert.sourceIp || "N/A"}</TableCell>
                <TableCell>
                  <MDBadge
                    badgeContent={alert.threatLevel}
                    color={getBadgeColor(alert.threatLevel)}
                    variant="gradient"
                    size="sm"
                  />
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={5} align="center">
                <MDTypography color="textSecondary" variant="body2">
                  No security alerts yet. System is clear.
                </MDTypography>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

SecurityAlertsPanel.propTypes = {
  alerts: PropTypes.arrayOf(PropTypes.object).isRequired,
};

// This is the main page component where the logic has been updated.
function SecurityLog() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    // --- REFACTORED to use apiClient for the initial secure HTTPS fetch ---
    const fetchInitialAlerts = async () => {
      try {
        const data = await apiClient("/api/alerts");
        setAlerts(data);
      } catch (error) {
        console.error("Failed to fetch initial alerts:", error);
      }
    };
    fetchInitialAlerts();

    // --- REFACTORED to use a configurable WSS (Secure WebSocket) URL ---
    // Read the secure WebSocket URL from environment variables, with a fallback.
    const wsUrl = process.env.REACT_APP_WS_URL || "wss://localhost:9998";
    const ws = new WebSocket(wsUrl);

    // All WebSocket event handling logic is preserved.
    ws.onopen = () => console.log("Secure Alerts WebSocket connected on Security Log page.");
    ws.onclose = () => console.log("Secure Alerts WebSocket disconnected.");
    ws.onmessage = (event) => {
      const newAlert = JSON.parse(event.data);
      // The logic to prepend new alerts is preserved.
      setAlerts((prevAlerts) => [newAlert, ...prevAlerts]);
    };

    // The cleanup function is preserved.
    return () => {
      ws.close();
    };
  }, []);

  // The component's JSX (visual structure) is completely unchanged.
  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  Live Security Log 🚨
                </MDTypography>
                <MDTypography variant="body2" color="white">
                  Real-time feed of security-related events.
                </MDTypography>
              </MDBox>
              <MDBox pt={3}>
                <SecurityAlertsPanel alerts={alerts} />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default SecurityLog;
