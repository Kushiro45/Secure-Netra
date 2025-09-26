// frontend/src/layouts/security/index.js

import React, { useState, useEffect, useMemo } from "react";
import PropTypes from "prop-types";
import {
  Grid,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Pagination,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
  Icon,
  IconButton,
  Tooltip,
} from "@mui/material";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDSnackbar from "components/MDSnackbar";

import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";

import apiClient from "apiClient";

// --- START: DEDICATED COMPONENTS FOR A "FROSTED GLASS" EFFECT ---

function HeaderFormControl({ label, value, onChange, children }) {
  return (
    <FormControl
      size="small"
      variant="outlined"
      sx={{
        minWidth: 150,
        "& .MuiInputLabel-root": {
          color: "white !important",
        },
        "& .MuiOutlinedInput-root": {
          height: "45px",
          color: "white",
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(8px)",
          borderRadius: "0.75rem",
          "& .MuiSelect-select": {
            color: "white",
          },
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255, 255, 255, 0.75)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "white",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "white",
          },
          "& .MuiSvgIcon-root": {
            color: "white",
          },
        },
      }}
    >
      <InputLabel>{label}</InputLabel>
      <Select label={label} value={value} onChange={onChange}>
        {children}
      </Select>
    </FormControl>
  );
}
HeaderFormControl.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  children: PropTypes.node.isRequired,
};

function HeaderTextField({ label, value, onChange }) {
  return (
    <TextField
      label={label}
      variant="outlined"
      size="small"
      value={value}
      onChange={onChange}
      sx={{
        "& .MuiInputLabel-root": {
          color: "white !important",
        },
        "& .MuiOutlinedInput-root": {
          height: "45px",
          color: "white",
          backgroundColor: "rgba(255, 255, 255, 0.2)",
          backdropFilter: "blur(8px)",
          borderRadius: "0.75rem",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255, 255, 255, 0.75)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "white",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "white",
          },
        },
      }}
    />
  );
}
HeaderTextField.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};

// --- END: DEDICATED STYLING COMPONENTS ---

function SecurityAlertsPanel({ alerts, onBlockIp }) {
  const getBadgeColor = (level) => {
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
    <TableContainer component={Paper} sx={{ boxShadow: "none" }}>
      <Table>
        <TableHead sx={{ display: "table-header-group" }}>
          <TableRow>
            <TableCell>Timestamp</TableCell>
            <TableCell>Type</TableCell>
            <TableCell sx={{ width: "40%" }}>Details</TableCell>
            <TableCell>Source IP</TableCell>
            <TableCell>Threat Level</TableCell>
            <TableCell align="center">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {alerts.length > 0 ? (
            alerts.map((alert) => {
              const sourceIp = alert.sourceIp || "N/A";
              const isBlockable = sourceIp && sourceIp !== "N/A" && sourceIp !== "Internal System";

              return (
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
                  <TableCell>{sourceIp}</TableCell>
                  <TableCell>
                    <MDBadge
                      badgeContent={alert.threatLevel}
                      color={getBadgeColor(alert.threatLevel)}
                      variant="gradient"
                      size="sm"
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="Block Source IP">
                      <span>
                        <IconButton
                          size="small"
                          onClick={() => onBlockIp(sourceIp)}
                          disabled={!isBlockable}
                        >
                          <Icon>block</Icon>
                        </IconButton>
                      </span>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} align="center">
                <MDTypography p={2} color="textSecondary" variant="body2">
                  No security alerts match your criteria.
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
  onBlockIp: PropTypes.func.isRequired,
};

function SecurityLog() {
  const [alerts, setAlerts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [threatLevelFilter, setThreatLevelFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", message: "" });
  const [isExporting, setIsExporting] = useState(false);

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  const showSnackbar = (message, color) => {
    setSnackbar({ open: true, color, message, key: new Date().getTime() });
  };

  const handleExportLogs = () => {
    setIsExporting(true);
    showSnackbar("Preparing log export...", "info");

    if (!alerts || alerts.length === 0) {
      showSnackbar("No security logs to export.", "warning");
      setIsExporting(false);
      return;
    }

    try {
      const headers = ["Timestamp", "Type", "Details", "Source IP", "Threat Level"];
      const escapeCsvCell = (cell) => `"${String(cell).replace(/"/g, '""')}"`;

      const csvRows = alerts.map((alert) =>
        [
          escapeCsvCell(new Date(alert.timestamp).toLocaleString()),
          escapeCsvCell(alert.type),
          escapeCsvCell(JSON.stringify(alert.details)),
          escapeCsvCell(alert.sourceIp || "N/A"),
          escapeCsvCell(alert.threatLevel),
        ].join(",")
      );

      const csvString = [headers.join(","), ...csvRows].join("\n");
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `security_logs_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export logs:", error);
      showSnackbar("Error preparing export.", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const fetchInitialAlerts = async () => {
    try {
      const data = await apiClient("/api/alerts");
      setAlerts(data);
    } catch (error) {
      console.error("Failed to fetch initial alerts:", error);
    }
  };

  useEffect(() => {
    fetchInitialAlerts();
    const wsUrl = process.env.REACT_APP_WS_URL || "wss://localhost:9998";
    const ws = new WebSocket(wsUrl);
    ws.onmessage = (event) => setAlerts((prevAlerts) => [JSON.parse(event.data), ...prevAlerts]);
    return () => ws.close();
  }, []);

  const handleBlockIp = async (ip) => {
    if (window.confirm(`Are you sure you want to block the IP address: ${ip}?`)) {
      try {
        await apiClient("/api/blocklist", {
          method: "POST",
          body: JSON.stringify({ ip, reason: "Manual block from Security Log" }),
        });
        showSnackbar(`Successfully blocked ${ip}.`, "success");
        fetchInitialAlerts();
      } catch (error) {
        console.error("Error blocking IP:", error);
        showSnackbar(error.response?.data?.message || `Failed to block ${ip}.`, "error");
      }
    }
  };

  const alertCounts = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    alerts.forEach((alert) => {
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
  }, [alerts]);

  const filteredAlerts = useMemo(() => {
    const lowercasedSearchTerm = searchTerm.toLowerCase();
    return alerts.filter((alert) => {
      const levelMatch =
        threatLevelFilter === "All" ||
        alert.threatLevel?.toLowerCase() === threatLevelFilter.toLowerCase();
      const searchMatch =
        !lowercasedSearchTerm ||
        alert.type?.toLowerCase().includes(lowercasedSearchTerm) ||
        (typeof alert.details === "string" &&
          alert.details.toLowerCase().includes(lowercasedSearchTerm)) ||
        JSON.stringify(alert.details).toLowerCase().includes(lowercasedSearchTerm) ||
        alert.sourceIp?.toLowerCase().includes(lowercasedSearchTerm);
      return levelMatch && searchMatch;
    });
  }, [alerts, threatLevelFilter, searchTerm]);

  useEffect(() => {
    setCurrentPage(1);
  }, [threatLevelFilter, searchTerm]);

  const pageCount = Math.ceil(filteredAlerts.length / itemsPerPage);
  const currentAlerts = useMemo(() => {
    const lastItemIndex = currentPage * itemsPerPage;
    const firstItemIndex = lastItemIndex - itemsPerPage;
    return filteredAlerts.slice(firstItemIndex, lastItemIndex);
  }, [filteredAlerts, currentPage]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="error"
                icon="dangerous"
                title="Critical Alerts"
                count={alertCounts.critical}
                percentage={{ color: "secondary", label: "Immediate attention required" }}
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
                percentage={{ color: "secondary", label: "High-priority events" }}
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
                percentage={{ color: "secondary", label: "Informational security events" }}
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
                percentage={{ color: "secondary", label: "Low-priority notifications" }}
              />
            </MDBox>
          </Grid>
        </Grid>

        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={2}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <MDBox>
                  <MDTypography variant="h6" color="white">
                    Live Security Log
                  </MDTypography>
                  <MDTypography variant="body2" color="white">
                    Real-time feed of security-related events.
                  </MDTypography>
                </MDBox>
                <MDBox display="flex" gap={2} alignItems="center">
                  <HeaderFormControl
                    label="Threat Level"
                    value={threatLevelFilter}
                    onChange={(e) => setThreatLevelFilter(e.target.value)}
                  >
                    <MenuItem value="All">All Levels</MenuItem>
                    <MenuItem value="Critical">Critical</MenuItem>
                    <MenuItem value="High">High</MenuItem>
                    <MenuItem value="Medium">Medium</MenuItem>
                    <MenuItem value="Low">Low</MenuItem>
                  </HeaderFormControl>
                  <HeaderTextField
                    label="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                  <Tooltip title="Export All Logs">
                    <span>
                      <IconButton
                        onClick={handleExportLogs}
                        disabled={isExporting}
                        sx={{
                          color: "white",
                          backgroundColor: "rgba(255, 255, 255, 0.2)",
                          backdropFilter: "blur(8px)",
                          "&:hover": {
                            backgroundColor: "rgba(255, 255, 255, 0.3)",
                          },
                        }}
                      >
                        <Icon>{isExporting ? "hourglass_top" : "download"}</Icon>
                      </IconButton>
                    </span>
                  </Tooltip>
                </MDBox>
              </MDBox>

              <MDBox pt={3}>
                <SecurityAlertsPanel alerts={currentAlerts} onBlockIp={handleBlockIp} />
              </MDBox>

              <Divider sx={{ mt: 0 }} />
              <MDBox p={2} display="flex" justifyContent="space-between" alignItems="center">
                <MDTypography variant="caption">
                  Showing {currentAlerts.length} of {filteredAlerts.length} results
                </MDTypography>
                {pageCount > 1 && (
                  <Pagination
                    count={pageCount}
                    page={currentPage}
                    onChange={(event, value) => setCurrentPage(value)}
                    color="info"
                    variant="outlined"
                    shape="rounded"
                  />
                )}
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      <MDSnackbar
        key={snackbar.key}
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="Security Action"
        content={snackbar.message}
        open={snackbar.open}
        onClose={closeSnackbar}
        autoHideDuration={4000}
        close={closeSnackbar}
      />
    </DashboardLayout>
  );
}

export default SecurityLog;
