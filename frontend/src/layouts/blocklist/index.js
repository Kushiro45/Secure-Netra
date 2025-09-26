import React, { useState, useEffect, useMemo } from "react";
import apiClient from "apiClient";

// @mui material components
import Grid from "@mui/material/Grid"; // <-- ADD THIS LINE
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Switch from "@mui/material/Switch";
import Autocomplete from "@mui/material/Autocomplete";
import Chip from "@mui/material/Chip";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Radio from "@mui/material/Radio";
import RadioGroup from "@mui/material/RadioGroup";
import FormControlLabel from "@mui/material/FormControlLabel";
import FormControl from "@mui/material/FormControl";
import FormLabel from "@mui/material/FormLabel";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import MDBadge from "components/MDBadge";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard"; // <-- ADD THIS LINE

// Data
import blocklistTableData from "layouts/blocklist/data/blocklistTableData";
import { countries } from "./countries";

function Blocklist() {
  // --- UNMODIFIED STATE ---
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [geofenceSettings, setGeofenceSettings] = useState({
    enabled: false,
    countries: [],
    mode: "deny",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [newBlock, setNewBlock] = useState({ ip: "", reason: "Manual block by admin." });
  const [notificationQueue, setNotificationQueue] = useState([]);
  const [currentTab, setCurrentTab] = useState(0);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedIpInfo, setSelectedIpInfo] = useState(null);
  const [isLoadingIpInfo, setIsLoadingIpInfo] = useState(false);

  // --- NEW STATE FOR TIMEOUT MODAL ---
  const [timeoutModalOpen, setTimeoutModalOpen] = useState(false);
  const [timeoutTarget, setTimeoutTarget] = useState({ ip: null, duration: "permanent" });

  // --- UNMODIFIED FUNCTIONS ---
  const showSnackbar = (message, color) => {
    setNotificationQueue((prev) => [...prev, { message, color, key: new Date().getTime() }]);
  };
  const handleCloseSnackbar = () => setNotificationQueue((prev) => prev.slice(1));
  const handleOpenBlockModal = () => setBlockModalOpen(true);
  const handleCloseBlockModal = () => setBlockModalOpen(false);
  const handleTabChange = (event, newValue) => setCurrentTab(newValue);
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBlock((prev) => ({ ...prev, [name]: value }));
  };
  const handleGeofenceToggle = (event) => {
    setGeofenceSettings({ ...geofenceSettings, enabled: event.target.checked });
  };
  const handleCountryChange = (event, value) => {
    const newCountries =
      geofenceSettings.mode === "allow"
        ? Array.from(new Set(["Private Network", ...value]))
        : value;
    setGeofenceSettings({ ...geofenceSettings, countries: newCountries });
  };
  const handleModeChange = (event) => {
    const newMode = event.target.value;
    const currentCountries = geofenceSettings.countries;
    const newCountries =
      newMode === "allow"
        ? Array.from(new Set(["Private Network", ...currentCountries]))
        : currentCountries.filter((c) => c !== "Private Network");
    setGeofenceSettings({ ...geofenceSettings, mode: newMode, countries: newCountries });
  };

  // --- NEW FUNCTIONS FOR TIMEOUT MODAL ---
  const handleOpenTimeoutModal = (ip) => {
    setTimeoutTarget({ ip, duration: "permanent" });
    setTimeoutModalOpen(true);
  };
  const handleCloseTimeoutModal = () => {
    setTimeoutModalOpen(false);
    setTimeoutTarget({ ip: null, duration: "permanent" });
  };
  const handleDurationChange = (event) => {
    setTimeoutTarget((prev) => ({ ...prev, duration: event.target.value }));
  };
  const handleSetTimeout = async () => {
    const { ip, duration } = timeoutTarget;
    try {
      const encodedIp = encodeURIComponent(ip);
      const updatedEntry = await apiClient(`/api/blocklist/${encodedIp}/timeout`, {
        method: "PUT",
        body: JSON.stringify({ duration }),
      });

      setBlockedIPs((prev) =>
        prev.map((entry) => (entry.ip === ip ? updatedEntry : entry))
      );
      showSnackbar(`Timeout for ${ip} successfully set.`, "success");
    } catch (error) {
      console.error("Error setting IP timeout:", error);
      showSnackbar(`Failed to set timeout: ${error.message}`, "error");
    } finally {
      handleCloseTimeoutModal();
    }
  };

  // --- UNMODIFIED useEffect and API Calls ---
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [blocklistData, geofenceData] = await Promise.all([
          apiClient("/api/blocklist"),
          apiClient("/api/geofence"),
        ]);
        setBlockedIPs(blocklistData);
        setGeofenceSettings(geofenceData);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  useEffect(() => {
    const intervalId = setInterval(() => {
      setBlockedIPs((prevIPs) => {
        const now = new Date();
        const activeIPs = prevIPs.filter(
          (ip) => !ip.expiresAt || new Date(ip.expiresAt) > now
        );
        if (activeIPs.length < prevIPs.length) {
          showSnackbar("An IP block has expired and was removed.", "info");
          return activeIPs;
        }
        return prevIPs;
      });
    }, 5000);

    return () => clearInterval(intervalId);
  }, [showSnackbar]);

  const handleBlockIP = async () => {
    try {
      const newBlockedIp = await apiClient("/api/blocklist", {
        method: "POST",
        body: JSON.stringify(newBlock),
      });
      setBlockedIPs((prev) => [newBlockedIp, ...prev]);
      showSnackbar(`IP ${newBlock.ip} blocked.`, "success");
      handleCloseBlockModal();
    } catch (error) {
      console.error("Error blocking IP:", error);
      showSnackbar(error.message, "error");
    }
  };

  const handleUnblockIP = async (ipToUnblock) => {
    if (!window.confirm(`Are you sure you want to unblock the IP "${ipToUnblock}"?`)) return;
    try {
      const encodedIp = encodeURIComponent(ipToUnblock);
      await apiClient(`/api/blocklist/${encodedIp}`, { method: "DELETE" });
      setBlockedIPs((prev) => prev.filter((entry) => entry.ip !== ipToUnblock));
      showSnackbar(`IP ${ipToUnblock} unblocked.`, "success");
    } catch (error) {
      console.error("Error unblocking IP:", error);
      showSnackbar("Failed to unblock IP.", "error");
    }
  };

  const handleClearBlocklist = async () => {
    if (
      !window.confirm(
        "Are you sure you want to unblock all IP addresses? This action cannot be undone."
      )
    )
      return;
    try {
      await apiClient("/api/blocklist", { method: "DELETE" });
      setBlockedIPs([]);
      showSnackbar("All IP addresses have been unblocked.", "success");
    } catch (error) {
      console.error("Error clearing blocklist:", error);
      showSnackbar("Failed to clear blocklist.", "error");
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      await apiClient("/api/geofence", {
        method: "PUT",
        body: JSON.stringify(geofenceSettings),
      });
      showSnackbar("Geofence settings updated.", "success");
    } catch (error) {
      console.error("Error saving geofence settings:", error);
      showSnackbar("Failed to save settings.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenInfoModal = async (ip) => {
    setInfoModalOpen(true);
    setIsLoadingIpInfo(true);
    try {
      const encodedIp = encodeURIComponent(ip);
      const data = await apiClient(`/api/ip-info/${encodedIp}`);
      setSelectedIpInfo(data);
    } catch (error) {
      console.error("Error fetching IP info:", error);
      setSelectedIpInfo(null);
    } finally {
      setIsLoadingIpInfo(false);
    }
  };

  const handleCloseInfoModal = () => {
    setInfoModalOpen(false);
    setSelectedIpInfo(null);
  };

  const tableData = useMemo(
    () =>
      blocklistTableData(
        blockedIPs,
        handleUnblockIP,
        handleOpenInfoModal,
        handleOpenTimeoutModal
      ),
    [blockedIPs]
  );

  // --- CALCULATIONS FOR INFO CARDS ---
  const totalBlocked = blockedIPs.length;
  const manualBlocks = blockedIPs.filter((ip) =>
    ip.reason.toLowerCase().includes("manual")
  ).length;
  const autoBlocks = totalBlocked - manualBlocks;
  const geofenceStatus = geofenceSettings.enabled ? "Active" : "Disabled";
  const geofenceCount = geofenceSettings.countries.length;

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        {/* --- ADDED INFO CARDS GRID --- */}
        <MDBox mb={3}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  color="dark"
                  icon="shield"
                  title="Total Blocked"
                  count={totalBlocked}
                  percentage={{
                    color: "secondary",
                    amount: "",
                    label: "All blocked IP addresses",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  color="warning"
                  icon="auto_awesome"
                  title="Automatic Blocks"
                  count={autoBlocks}
                  percentage={{
                    color: "secondary",
                    amount: "",
                    label: "Blocked by system rules",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  color="info"
                  icon="person_add"
                  title="Manual Blocks"
                  count={manualBlocks}
                  percentage={{
                    color: "secondary",
                    amount: "",
                    label: "Blocked by an administrator",
                  }}
                />
              </MDBox>
            </Grid>
            <Grid item xs={12} md={6} lg={3}>
              <MDBox mb={1.5}>
                <ComplexStatisticsCard
                  color={geofenceSettings.enabled ? "success" : "secondary"}
                  icon="public"
                  title="Geofence Policy"
                  count={geofenceStatus}
                  percentage={{
                    color: "secondary",
                    amount: `${geofenceCount} countries`,
                    label: `in ${geofenceSettings.mode} mode`,
                  }}
                />
              </MDBox>
            </Grid>
          </Grid>
        </MDBox>

        {/* --- ORIGINAL CARD WITH TABLE --- */}
        <Card>
          {/* Header */}
          <MDBox
            mx={2}
            mt={-3}
            py={2}
            px={2}
            variant="gradient"
            bgColor="info"
            borderRadius="lg"
            coloredShadow="info"
          >
            <MDTypography variant="h6" color="white">
              Network Security Controls
            </MDTypography>
            <Tabs value={currentTab} onChange={handleTabChange} textColor="inherit">
              <Tab label="IP Blocklist" />
              <Tab label="Geofence Policy" />
            </Tabs>
          </MDBox>

          <MDBox p={3}>
            {currentTab === 0 && (
              <MDBox>
                <MDBox display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                  <MDTypography variant="h6">
                    Blocked IP Addresses
                  </MDTypography>
                  <MDBox>
                    <MDButton
                      variant="gradient"
                      color="error"
                      onClick={handleClearBlocklist}
                      style={{ marginRight: "10px" }}
                    >
                      <Icon>delete_sweep</Icon> Clear Blocklist
                    </MDButton>
                    <MDButton variant="gradient" color="dark" onClick={handleOpenBlockModal}>
                      <Icon>add_moderator</Icon> Manually Block IP
                    </MDButton>
                  </MDBox>
                </MDBox>
                <DataTable
                  table={tableData}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                />
              </MDBox>
            )}

            {currentTab === 1 && (
              <MDBox>
                {isLoading ? (
                  <MDBox display="flex" justifyContent="center" py={5}>
                    <CircularProgress />
                  </MDBox>
                ) : (
                  <>
                    <MDBox display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                      <MDTypography variant="h6">Enable Geofence</MDTypography>
                      <Switch
                        checked={geofenceSettings.enabled}
                        onChange={handleGeofenceToggle}
                      />
                    </MDBox>
                    <MDTypography variant="body2" color="text" mb={2}>
                      When enabled, login attempts can be filtered by country.
                    </MDTypography>
                    <Divider />
                    <MDBox mt={2}>
                      <FormControl component="fieldset">
                        <FormLabel component="legend">Policy Mode</FormLabel>
                        <RadioGroup
                          row
                          value={geofenceSettings.mode}
                          onChange={handleModeChange}
                        >
                          <FormControlLabel
                            value="deny"
                            control={<Radio />}
                            label="Blacklist (Block selected countries)"
                          />
                          <FormControlLabel
                            value="allow"
                            control={<Radio />}
                            label="Whitelist (Allow ONLY selected countries)"
                          />
                        </RadioGroup>
                      </FormControl>
                    </MDBox>
                    <MDBox mt={2}>
                      <MDTypography variant="h6">
                        {geofenceSettings.mode === "deny"
                          ? "Blocked Countries"
                          : "Allowed Countries"}
                      </MDTypography>
                      <Autocomplete
                        multiple
                        fullWidth
                        options={countries.filter((c) => c !== "Private Network")}
                        value={geofenceSettings.countries.filter((c) => c !== "Private Network")}
                        onChange={handleCountryChange}
                        renderTags={(value, getTagProps) =>
                          value.map((option, index) => (
                            <Chip
                              key={option}
                              variant="outlined"
                              label={option}
                              {...getTagProps({ index })}
                            />
                          ))
                        }
                        renderInput={(params) => (
                          <TextField {...params} variant="standard" label="Select Countries" />
                        )}
                      />
                    </MDBox>
                    <MDBox mt={4} display="flex" justifyContent="flex-end">
                      <MDButton
                        variant="gradient"
                        color="info"
                        onClick={handleSaveChanges}
                        disabled={isSaving}
                      >
                        {isSaving ? "Saving..." : "Save Changes"}
                      </MDButton>
                    </MDBox>
                  </>
                )}
              </MDBox>
            )}
          </MDBox>
        </Card>
      </MDBox>
      <Footer />

      {/* Manual Block Modal */}
      <Dialog open={blockModalOpen} onClose={handleCloseBlockModal}>
        <DialogTitle>Manually Block an IP Address</DialogTitle>
        <DialogContent>
          <MDBox component="form" role="form" mt={2}>
            <MDBox mb={2}>
              <TextField
                name="ip"
                label="IP Address"
                variant="outlined"
                fullWidth
                onChange={handleInputChange}
                autoFocus
              />
            </MDBox>
            <MDBox mb={2}>
              <TextField
                name="reason"
                label="Reason"
                variant="outlined"
                fullWidth
                value={newBlock.reason}
                onChange={handleInputChange}
              />
            </MDBox>
          </MDBox>
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseBlockModal} color="secondary">
            Cancel
          </MDButton>
          <MDButton onClick={handleBlockIP} color="error">
            Block IP
          </MDButton>
        </DialogActions>
      </Dialog>

      {/* IP Timeout Modal */}
      <Dialog
        open={timeoutModalOpen}
        onClose={handleCloseTimeoutModal}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle>Set Block Duration for {timeoutTarget.ip}</DialogTitle>
        <DialogContent>
          <FormControl component="fieldset" sx={{ mt: 2 }}>
            <FormLabel component="legend">Timeout Duration</FormLabel>
            <RadioGroup
              name="duration-group"
              value={timeoutTarget.duration}
              onChange={handleDurationChange}
            >
              <FormControlLabel value="5m" control={<Radio />} label="5 Minutes" />
              <FormControlLabel value="1h" control={<Radio />} label="1 Hour" />
              <FormControlLabel value="24h" control={<Radio />} label="24 Hours" />
              <FormControlLabel value="permanent" control={<Radio />} label="Permanent" />
            </RadioGroup>
          </FormControl>
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseTimeoutModal} color="secondary">
            Cancel
          </MDButton>
          <MDButton onClick={handleSetTimeout} color="info">
            Set Timeout
          </MDButton>
        </DialogActions>
      </Dialog>

      {/* Info Modal */}
      <Dialog open={infoModalOpen} onClose={handleCloseInfoModal} fullWidth maxWidth="sm">
        <DialogTitle>Threat Intelligence Report</DialogTitle>
        <DialogContent dividers>
          {isLoadingIpInfo ? (
            <MDBox display="flex" justifyContent="center" py={5}>
              <CircularProgress color="info" />
            </MDBox>
          ) : selectedIpInfo ? (
            <MDBox>
              <MDTypography variant="h6">{selectedIpInfo.ipAddress}</MDTypography>
              <MDTypography variant="body2" color="text" gutterBottom>
                Full report from AbuseIPDB
              </MDTypography>
              <Divider sx={{ my: 1 }} />

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Country:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.countryName || "N/A"}
                </MDTypography>
              </MDBox>

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Abuse Confidence Score:</MDTypography>
                <MDBadge
                  badgeContent={`${selectedIpInfo.abuseConfidenceScore}%`}
                  color={
                    selectedIpInfo.abuseConfidenceScore > 75
                      ? "error"
                      : selectedIpInfo.abuseConfidenceScore > 25
                      ? "warning"
                      : "success"
                  }
                  variant="gradient"
                  container
                />
              </MDBox>

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Total Reports:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.totalReports}
                </MDTypography>
              </MDBox>

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">ISP:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.isp || "N/A"}
                </MDTypography>
              </MDBox>

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Domain:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.domain || "N/A"}
                </MDTypography>
              </MDBox>

              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Last Reported:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.lastReportedAt
                    ? new Date(selectedIpInfo.lastReportedAt).toLocaleString()
                    : "Never"}
                </MDTypography>
              </MDBox>
            </MDBox>
          ) : (
            <MDTypography>No information available. The lookup may have failed.</MDTypography>
          )}
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseInfoModal} color="secondary">
            Close
          </MDButton>
        </DialogActions>
      </Dialog>

      {/* Snackbar queue */}
      {notificationQueue.length > 0 && (
        <MDSnackbar
          key={notificationQueue[0].key}
          color={notificationQueue[0].color || "info"}
          icon={notificationQueue[0].color === "success" ? "check" : "warning"}
          title="Network Security"
          content={notificationQueue[0].message}
          open
          onClose={handleCloseSnackbar}
          autoHideDuration={6000}
          close={handleCloseSnackbar}
          bgWhite
        />
      )}
    </DashboardLayout>
  );
}

export default Blocklist;