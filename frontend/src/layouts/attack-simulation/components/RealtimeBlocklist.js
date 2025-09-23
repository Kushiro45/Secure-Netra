// frontend/src/layouts/attack-simulation/components/RealtimeBlocklist.js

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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Link,
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// A small, reusable component to display a single piece of IP info
function InfoPair({ label, value }) {
  return (
    <Grid item xs={12} sm={6}>
      <MDTypography variant="caption" color="text" fontWeight="bold" textTransform="uppercase">
        {label}:
      </MDTypography>
      <MDTypography variant="body2">{value || "N/A"}</MDTypography>
    </Grid>
  );
}

InfoPair.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

function RealtimeBlocklist({ refreshTrigger }) {
  const [blockedIps, setBlockedIps] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // State for the IP info modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIp, setSelectedIp] = useState(null);
  const [ipInfo, setIpInfo] = useState(null);
  const [isModalLoading, setIsModalLoading] = useState(false);

  const handleIpClick = async (ip) => {
    setSelectedIp(ip);
    setModalOpen(true);
    setIsModalLoading(true);
    const token = localStorage.getItem("authToken");
    try {
      const response = await fetch(`http://localhost:5000/api/ip-info/${encodeURIComponent(ip)}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        setIpInfo(await response.json());
      } else {
        setIpInfo({ error: "Could not fetch IP details." });
      }
    } catch (error) {
      setIpInfo({ error: "Server connection error." });
    } finally {
      setIsModalLoading(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedIp(null);
    setIpInfo(null);
  };

  useEffect(() => {
    const fetchBlocklist = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("authToken");
      try {
        const response = await fetch("http://localhost:5000/api/blocklist", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          setBlockedIps(data.slice(0, 15));
        }
      } catch (error) {
        console.error("Failed to fetch blocklist for dashboard:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchBlocklist();
  }, [refreshTrigger]);

  return (
    <>
      <Card>
        <MDBox pt={2} px={2}>
          <MDTypography variant="h6">Real-time Blocklist (Most Recent)</MDTypography>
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
                    <TableCell>Blocked IP</TableCell>
                    <TableCell>Reason</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {blockedIps.length > 0 ? (
                    blockedIps.map((entry) => (
                      <TableRow
                        key={entry.ip}
                        onClick={() => handleIpClick(entry.ip)}
                        sx={{
                          cursor: "pointer",
                          "&:hover": { backgroundColor: "rgba(0, 0, 0, 0.04)" },
                        }}
                      >
                        <TableCell>
                          <MDTypography variant="caption" color="error" fontWeight="medium">
                            {entry.ip}
                          </MDTypography>
                        </TableCell>
                        <TableCell>{entry.reason}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={2} align="center">
                        <MDTypography color="text" variant="caption">
                          No IPs have been blocked yet.
                        </MDTypography>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            )}
          </TableContainer>
        </MDBox>
      </Card>

      <Dialog open={modalOpen} onClose={handleCloseModal} fullWidth maxWidth="sm">
        <DialogTitle>IP Intelligence Report: {selectedIp}</DialogTitle>
        <DialogContent dividers>
          {isModalLoading ? (
            <MDBox display="flex" justifyContent="center" py={5}>
              <CircularProgress />
            </MDBox>
          ) : ipInfo && !ipInfo.error ? (
            <Grid container spacing={2}>
              <InfoPair label="Country" value={ipInfo.countryName} />
              <InfoPair label="ISP" value={ipInfo.isp} />
              <InfoPair label="Usage Type" value={ipInfo.usageType} />
              <InfoPair label="Domain" value={ipInfo.domain} />
              <InfoPair label="Abuse Confidence Score" value={`${ipInfo.abuseConfidenceScore}%`} />
              <Grid item xs={12}>
                <Link
                  href={`https://www.abuseipdb.com/check/${selectedIp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MDButton variant="outlined" color="info" size="small">
                    View Full Report on AbuseIPDB
                  </MDButton>
                </Link>
              </Grid>
            </Grid>
          ) : (
            <MDTypography color="error">
              {ipInfo?.error || "An unknown error occurred."}
            </MDTypography>
          )}
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseModal} color="secondary">
            Close
          </MDButton>
        </DialogActions>
      </Dialog>
    </>
  );
}

RealtimeBlocklist.propTypes = {
  refreshTrigger: PropTypes.number.isRequired,
};

export default RealtimeBlocklist;
