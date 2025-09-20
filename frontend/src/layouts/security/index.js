/**
=========================================================
* This is the new Security Log page
=========================================================
*/

import { useState, useEffect } from "react";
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

// This is the component that renders the table of alerts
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
                  {/* Check for the specific 'Honeypot' type first */}
                  {alert.type === "Honeypot Triggered" && typeof alert.details === 'object' ? (
                    <MDBox sx={{ fontSize: "0.875rem" }}>
                      <MDTypography variant="inherit" color="error" fontWeight="bold">
                        {alert.details.message}
                      </MDTypography>
                      <MDTypography variant="inherit">
                        Endpoint: {alert.details.endpoint}
                      </MDTypography>
                    </MDBox>
                  ) : // Then check for the 'Failed Login' details structure
                  alert.details?.attemptedUsername ? (
                    `Attempted Login for User: ${alert.details.attemptedUsername}`
                  ) : // Finally, fall back to rendering simple string details
                  typeof alert.details === 'string' ? (
                    alert.details
                  ) : (
                    // As a safe default, if details is some other object, stringify it to prevent crashing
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

// This is the main page component that fetches data and connects to the WebSocket
function SecurityLog() {
  const [alerts, setAlerts] = useState([]);

  useEffect(() => {
    const fetchInitialAlerts = async () => {
      const token = localStorage.getItem("authToken");
      try {
        const response = await fetch("http://localhost:5000/api/alerts", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setAlerts(data);
        }
      } catch (error) {
        console.error("Failed to fetch initial alerts:", error);
      }
    };
    fetchInitialAlerts();

    const ws = new WebSocket("ws://localhost:9998");
    ws.onopen = () => console.log("Alerts WebSocket connected on Security Log page.");
    ws.onclose = () => console.log("Alerts WebSocket disconnected.");
    ws.onmessage = (event) => {
      const newAlert = JSON.parse(event.data);
      console.log("New alert received:", newAlert);
      // --- THIS IS THE NON-ABSTRACTED FIX ---
      // We use the concat method to explicitly create a new array
      // with the new alert at the beginning.
      setAlerts((prevAlerts) => [newAlert].concat(prevAlerts));
    };

    return () => {
      ws.close();
    };
  }, []);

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
