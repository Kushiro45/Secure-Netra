import React, { useState, useEffect, useMemo } from "react";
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
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This will be used for the initial secure HTTPS fetch.
import apiClient from "apiClient";
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

// This is the component that renders the table of alerts.
// It is a "dumb" component that just displays data and is UNCHANGED.
function SecurityAlertsPanel({ alerts }) {
  const getBadgeColor = (level) => {
    // Corrected to handle 'Critical' as well
    const threat = level?.toLowerCase();
    switch (threat) {
      case "critical":
        return "error";
      case "high":
        return "warning";
      case "medium":
        return "info";
      case "low":
        return "success";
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

// This is the main page component where the new features are added.
function SecurityLog() {
  const [alerts, setAlerts] = useState([]);

  // YOUR ORIGINAL useEffect for fetching data and connecting to WebSocket is PRESERVED
  useEffect(() => {
    const fetchInitialAlerts = async () => {
      try {
        const data = await apiClient("/api/alerts");
        setAlerts(data);
      } catch (error) {
        console.error("Failed to fetch initial alerts:", error);
      }
    };
    fetchInitialAlerts();

    const wsUrl = process.env.REACT_APP_WS_URL || "wss://localhost:9998";
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => console.log("Secure Alerts WebSocket connected on Security Log page.");
    ws.onclose = () => console.log("Secure Alerts WebSocket disconnected.");
    ws.onmessage = (event) => {
      const newAlert = JSON.parse(event.data);
      setAlerts((prevAlerts) => [newAlert, ...prevAlerts]);
    };

    return () => {
      ws.close();
    };
  }, []);

  // =================================================================
  // START: NEW ALERT COUNTING LOGIC (FIXED)
  // This logic now correctly uses your 'alerts' state and 'threatLevel' property.
  // =================================================================
  const alertCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    alerts.forEach((alert) => {
      // Use the 'threatLevel' property from your data
      switch (alert.threatLevel?.toLowerCase()) {
        case "critical":
          counts.critical += 1;
          break;
        case "high":
          counts.high += 1;
          break;
        case "medium":
          counts.medium += 1;
          break;
        case "low":
          counts.low += 1;
          break;
        default:
          break;
      }
    });
    return counts;
  }, [alerts]); // CRITICAL FIX: This now re-runs whenever the `alerts` state changes.
  // =================================================================
  // END: NEW ALERT COUNTING LOGIC (FIXED)
  // =================================================================

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        {/* ================================================================= */}
        {/* START: NEW WAZUH-STYLE ALERT SUMMARY BOXES                     */}
        {/* ================================================================= */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="error"
                icon="dangerous"
                title="Critical Alerts"
                count={alertCounts.critical}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "Immediate attention required",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="warning"
                icon="warning"
                title="High Alerts"
                count={alertCounts.high}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "High-priority events",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="info"
                icon="info"
                title="Medium Alerts"
                count={alertCounts.medium}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "Informational security events",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="success"
                icon="check_circle"
                title="Low Alerts"
                count={alertCounts.low}
                percentage={{
                  color: "secondary",
                  amount: "",
                  label: "Low-priority notifications",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>
        {/* ================================================================= */}
        {/* END: NEW WAZUH-STYLE ALERT SUMMARY BOXES                       */}
        {/* ================================================================= */}

        {/* YOUR ORIGINAL LIVE SECURITY LOG TABLE - UNCHANGED */}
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
