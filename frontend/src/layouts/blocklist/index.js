// frontend/src/layouts/blocklist/index.js

import React, { useState, useEffect, useMemo } from "react";

// @mui material components
import Grid from "@mui/material/Grid";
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
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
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

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";

// Data
import blocklistTableData from "layouts/blocklist/data/blocklistTableData";
import { countries } from "./countries";

function Blocklist() {
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [geofenceSettings, setGeofenceSettings] = useState({
    enabled: false,
    countries: [],
    // --- FIX: Use 'deny' as the default to match the backend ---
    mode: "deny",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [blockModalOpen, setBlockModalOpen] = useState(false);
  const [newBlock, setNewBlock] = useState({ ip: "", reason: "Manual block by admin." });
  const [notificationQueue, setNotificationQueue] = useState([]);
  const [currentTab, setCurrentTab] = useState(0);
  const [simulationMenu, setSimulationMenu] = useState(null);
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedIpInfo, setSelectedIpInfo] = useState(null);
  const [isLoadingIpInfo, setIsLoadingIpInfo] = useState(false);

  const showSnackbar = (message, color) => {
    setNotificationQueue((prev) => [...prev, { message, color, key: new Date().getTime() }]);
  };

  const handleCloseSnackbar = () => {
    setNotificationQueue((prev) => prev.slice(1));
  };

  const openSimulationMenu = (event) => setSimulationMenu(event.currentTarget);
  const closeSimulationMenu = () => setSimulationMenu(null);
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
      // --- FIX: Check for 'allow' instead of 'whitelist' ---
      geofenceSettings.mode === "allow"
        ? Array.from(new Set(["Private Network", ...value]))
        : value;
    setGeofenceSettings({ ...geofenceSettings, countries: newCountries });
  };

  const handleModeChange = (event) => {
    const newMode = event.target.value;
    const currentCountries = geofenceSettings.countries;
    const newCountries =
      // --- FIX: Check for 'allow' instead of 'whitelist' ---
      newMode === "allow"
        ? Array.from(new Set(["Private Network", ...currentCountries]))
        : currentCountries.filter((c) => c !== "Private Network");

    setGeofenceSettings({ ...geofenceSettings, mode: newMode, countries: newCountries });
  };

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const [blocklistRes, geofenceRes] = await Promise.all([
          fetch("http://localhost:5000/api/blocklist", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch("http://localhost:5000/api/geofence", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        if (!blocklistRes.ok || !geofenceRes.ok) throw new Error("Failed to fetch initial data.");
        const blocklistData = await blocklistRes.json();
        const geofenceData = await geofenceRes.json();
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

  const handleBlockIP = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/blocklist", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(newBlock),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to block IP.");
      }
      const newBlockedIp = await response.json();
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
      const token = localStorage.getItem("authToken");
      const encodedIp = encodeURIComponent(ipToUnblock);
      const response = await fetch(`http://localhost:5000/api/blocklist/${encodedIp}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to unblock IP.");
      setBlockedIPs((prev) => prev.filter((entry) => entry.ip !== ipToUnblock));
      showSnackbar(`IP ${ipToUnblock} unblocked.`, "success");
    } catch (error) {
      console.error("Error unblocking IP:", error);
      showSnackbar("Failed to unblock IP.", "error");
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/geofence", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(geofenceSettings),
      });
      if (!response.ok) throw new Error("Failed to save settings.");
      showSnackbar("Geofence settings updated.", "success");
    } catch (error) {
      console.error("Error saving geofence settings:", error);
      showSnackbar("Failed to save settings.", "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSimulateAttack = async (type) => {
    closeSimulationMenu();
    showSnackbar(`Running ${type.replace("-", " ")} simulation...`, "info");
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/simulate/attack", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type }),
      });
      if (!response.ok) throw new Error("Simulation failed on the server.");
      const data = await response.json();
      showSnackbar(data.message, "success");
      const blocklistRes = await fetch("http://localhost:5000/api/blocklist", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const blocklistData = await blocklistRes.json();
      setBlockedIPs(blocklistData);
    } catch (error) {
      console.error("Error running simulation:", error);
      showSnackbar("Simulation failed.", "error");
    }
  };

  const handleOpenInfoModal = async (ip) => {
    setInfoModalOpen(true);
    setIsLoadingIpInfo(true);
    try {
      const token = localStorage.getItem("authToken");
      const encodedIp = encodeURIComponent(ip);
      const response = await fetch(`http://localhost:5000/api/ip-info/${encodedIp}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch IP info.");
      const data = await response.json();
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
    () => blocklistTableData(blockedIPs, handleUnblockIP, handleOpenInfoModal),
    [blockedIPs]
  );

  const renderSimulationMenu = (
    <Menu anchorEl={simulationMenu} open={Boolean(simulationMenu)} onClose={closeSimulationMenu}>
      <MenuItem onClick={() => handleSimulateAttack("brute-force")}>Simulate Brute-Force</MenuItem>
      <MenuItem onClick={() => handleSimulateAttack("credential-stuffing")}>
        Simulate Credential Stuffing
      </MenuItem>
      <MenuItem onClick={() => handleSimulateAttack("geofence-violation")}>
        Simulate Geofence Violation
      </MenuItem>
      <Divider sx={{ my: 0.5 }} />
      <MenuItem
        onClick={() => {
          closeSimulationMenu();
          handleOpenBlockModal();
        }}
      >
        Manually Block IP
      </MenuItem>
    </Menu>
  );

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Card>
          <MDBox
            mx={2}
            mt={-3}
            py={2}
            px={2}
            variant="gradient"
            bgColor="error"
            borderRadius="lg"
            coloredShadow="error"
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
                    Blocked IP Addresses ({tableData.rows.length} Total)
                  </MDTypography>
                  <MDButton
                    variant="gradient"
                    color="dark"
                    onClick={openSimulationMenu}
                    endIcon={<Icon>expand_more</Icon>}
                  >
                    Actions
                  </MDButton>
                  {renderSimulationMenu}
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
                      <Switch checked={geofenceSettings.enabled} onChange={handleGeofenceToggle} />
                    </MDBox>
                    <MDTypography variant="body2" color="text" mb={2}>
                      When enabled, login attempts can be filtered by country.
                    </MDTypography>
                    <Divider />
                    <MDBox mt={2}>
                      <FormControl component="fieldset">
                        <FormLabel component="legend">Policy Mode</FormLabel>
                        <RadioGroup row value={geofenceSettings.mode} onChange={handleModeChange}>
                          {/* --- FIX: Use 'deny' value --- */}
                          <FormControlLabel
                            value="deny"
                            control={<Radio />}
                            label="Blacklist (Block selected countries)"
                          />
                          {/* --- FIX: Use 'allow' value --- */}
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
                        {/* --- FIX: Check for 'deny' --- */}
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
              <Divider />
              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Country:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.countryName || "N/A"}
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
              <Divider />
              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Abuse Score:</MDTypography>
                <Chip
                  label={`${selectedIpInfo.abuseConfidenceScore}%`}
                  color={selectedIpInfo.abuseConfidenceScore > 50 ? "error" : "success"}
                />
              </MDBox>
              <MDBox display="flex" justifyContent="space-between" py={1}>
                <MDTypography variant="body2">Total Reports:</MDTypography>
                <MDTypography variant="body2" fontWeight="medium">
                  {selectedIpInfo.totalReports}
                </MDTypography>
              </MDBox>
            </MDBox>
          ) : (
            <MDTypography>No information available.</MDTypography>
          )}
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseInfoModal} color="secondary">
            Close
          </MDButton>
        </DialogActions>
      </Dialog>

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
