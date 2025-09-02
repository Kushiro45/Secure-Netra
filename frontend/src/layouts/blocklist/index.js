import React, { useState, useEffect } from "react";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";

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

function Blocklist() {
  const [blockedIPs, setBlockedIPs] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newBlock, setNewBlock] = useState({ ip: "", reason: "Manual block by admin." });
  const [snackbar, setSnackbar] = useState({ open: false, color: "success", message: "" });

  // NEW: State for the IP Info modal
  const [infoModalOpen, setInfoModalOpen] = useState(false);
  const [selectedIpInfo, setSelectedIpInfo] = useState(null);
  const [isLoadingIpInfo, setIsLoadingIpInfo] = useState(false);

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });
  const handleOpenModal = () => setModalOpen(true);
  const handleCloseModal = () => setModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBlock((prev) => ({ ...prev, [name]: value }));
  };

  const fetchBlockedIPs = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/blocklist", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to fetch blocklist.");
      const data = await response.json();
      setBlockedIPs(data);
    } catch (error) {
      console.error("Error fetching blocklist:", error);
    }
  };

  useEffect(() => {
    fetchBlockedIPs();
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

      await fetchBlockedIPs();
      setSnackbar({
        open: true,
        color: "success",
        message: `IP ${newBlock.ip} blocked successfully.`,
      });
      handleCloseModal();
    } catch (error) {
      console.error("Error blocking IP:", error);
      setSnackbar({ open: true, color: "error", message: error.message });
    }
  };

  const handleUnblockIP = async (ipToUnblock) => {
    if (!window.confirm(`Are you sure you want to unblock the IP "${ipToUnblock}"?`)) {
      return;
    }
    try {
      const token = localStorage.getItem("authToken");
      const encodedIp = encodeURIComponent(ipToUnblock);
      const response = await fetch(`http://localhost:5000/api/blocklist/${encodedIp}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error("Failed to unblock IP.");

      setBlockedIPs((prev) => prev.filter((entry) => entry.ip !== ipToUnblock));
      setSnackbar({
        open: true,
        color: "success",
        message: `IP ${ipToUnblock} unblocked successfully.`,
      });
    } catch (error) {
      console.error("Error unblocking IP:", error);
      setSnackbar({ open: true, color: "error", message: "Failed to unblock IP." });
    }
  };

  // NEW: "IP Info" modal functions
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

  const { columns, rows } = blocklistTableData(blockedIPs, handleUnblockIP, handleOpenInfoModal);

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
                bgColor="error"
                borderRadius="lg"
                coloredShadow="error"
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <MDTypography variant="h6" color="white">
                  IP Blocklist ({rows.length} Blocked)
                </MDTypography>
                <MDButton variant="gradient" color="dark" onClick={handleOpenModal}>
                  <Icon sx={{ fontWeight: "bold" }}>block</Icon>
                  &nbsp;Block an IP
                </MDButton>
              </MDBox>
              <MDBox pt={3}>
                <DataTable
                  table={{ columns, rows }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      <Dialog open={modalOpen} onClose={handleCloseModal}>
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
          <MDButton onClick={handleCloseModal} color="secondary">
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

      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="Blocklist Management"
        content={snackbar.message}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </DashboardLayout>
  );
}

export default Blocklist;
