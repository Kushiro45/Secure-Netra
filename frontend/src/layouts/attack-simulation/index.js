import React, { useState, useCallback } from "react";
import { Grid } from "@mui/material";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import AttackControls from "layouts/attack-simulation/components/AttackControls";
import LiveSecurityLog from "layouts/attack-simulation/components/LiveSecurityLog";
import RealtimeBlocklist from "layouts/attack-simulation/components/RealtimeBlocklist";
import TechniqueDetailModal from "layouts/attack-simulation/components/TechniqueDetailModal";

function AttackSimulation() {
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
          <Grid item xs={12} lg={8}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <AttackControls onAttackSimulated={handleAttackSimulation} />
              </Grid>
              <Grid item xs={12}>
                <LiveSecurityLog
                  key={`log-${refreshKey}`}
                  refreshTrigger={refreshKey}
                  onAlertClick={handleAlertClick}
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={12} lg={4}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <RealtimeBlocklist key={`blocklist-${refreshKey}`} refreshTrigger={refreshKey} />
              </Grid>
            </Grid>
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
