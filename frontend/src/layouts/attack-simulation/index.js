import React, { useState, useCallback } from "react";
import { Grid } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography"; // Import MDTypography for the header text
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import AttackControls from "layouts/attack-simulation/components/AttackControls";
import LiveSecurityLog from "layouts/attack-simulation/components/LiveSecurityLog";
import RealtimeBlocklist from "layouts/attack-simulation/components/RealtimeBlocklist";
import TechniqueDetailModal from "layouts/attack-simulation/components/TechniqueDetailModal";

function AttackSimulation() {
  // All existing state and functionality is preserved.
  const [modalData, setModalData] = useState({ open: false, techniqueId: null });
  const [refreshKey, setRefreshKey] = useState(0);

  const handleAttackSimulation = useCallback(() => {
    setTimeout(() => {
      setRefreshKey((prevKey) => prevKey + 1);
    }, 500);
  }, []);

  const handleAlertClick = useCallback((techniqueId) => {
    if (techniqueId) {
      setModalData({ open: true, techniqueId });
    }
  }, []);

  const handleCloseModal = () => {
    setModalData({ open: false, techniqueId: null });
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <MDBox
              variant="gradient"
              bgColor="info"
              borderRadius="lg"
              coloredShadow="info"
              py={3}
              px={2}
            >
              <MDTypography variant="h6" color="white">
                Live Attack Simulation
              </MDTypography>
            </MDBox>
          </Grid>
          {/* The AttackControls Card is now placed below the new header */}
          <Grid item xs={12}>
            <AttackControls onAttackSimulated={handleAttackSimulation} />
          </Grid>

          {/* Bottom Row: Two Columns */}
          <Grid item xs={12} md={6}>
            <LiveSecurityLog
              key={`log-${refreshKey}`}
              refreshTrigger={refreshKey}
              onAlertClick={handleAlertClick}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <RealtimeBlocklist key={`blocklist-${refreshKey}`} refreshTrigger={refreshKey} />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />
      <TechniqueDetailModal
        open={modalData.open}
        techniqueId={modalData.techniqueId}
        onClose={handleCloseModal}
      />
    </DashboardLayout>
  );
}

export default AttackSimulation;
