import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { Link } from "react-router-dom"; // Import Link for navigation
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
  Icon, // Import Icon
  IconButton, // Import IconButton
  Tooltip, // Import Tooltip
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import apiClient from "apiClient.js";

function LiveSecurityLog({ onAlertClick, refreshTrigger }) {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchAlerts = async () => {
      setIsLoading(true);
      try {
        const data = await apiClient("/api/alerts");
        setAlerts(data.slice(0, 15));
      } catch (error) {
        console.error("Failed to fetch alerts for dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAlerts();
  }, [refreshTrigger]);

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
    <Card sx={{ height: "100%" }}>
      {/*
        =======================================================
        === THE CHANGE IS HERE: Header is now a flexbox     ===
        =======================================================
        - justifyContent: "space-between" pushes the title and button to opposite ends.
      */}
      <MDBox pt={2} px={2} display="flex" justifyContent="space-between" alignItems="center">
        <MDTypography variant="h6">Live Security Log (Most Recent)</MDTypography>
        <Tooltip title="Go to Full Security Log" placement="top">
          <IconButton component={Link} to="/security" color="secondary" size="small">
            <Icon>open_in_new</Icon>
          </IconButton>
        </Tooltip>
      </MDBox>
      <MDBox p={2}>
        <TableContainer
          component={Paper}
          sx={{ boxShadow: "none", maxHeight: 400, overflowY: "auto" }}
        >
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
