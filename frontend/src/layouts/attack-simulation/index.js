// src/layouts/attack-simulation/index.js

import React, { useState } from "react";
import { Grid } from "@mui/material";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";

// Layout components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Attack Simulation components
import AttackControls from "layouts/attack-simulation/components/AttackControls";
import LiveSecurityLog from "layouts/attack-simulation/components/LiveSecurityLog";
import RealtimeBlocklist from "layouts/attack-simulation/components/RealtimeBlocklist";
import TechniqueDetailModal from "layouts/attack-simulation/components/TechniqueDetailModal";

function AttackSimulation() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTechniqueId, setSelectedTechniqueId] = useState(null);

  const handleAlertClick = (techniqueId) => {
    setSelectedTechniqueId(techniqueId);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTechniqueId(null); // Clear the ID when closing
  };

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1); // Increment to trigger useEffect in children
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            {/* --- START: FIX --- */}
            {/* The prop name has been changed back to onAttackSimulated to match what the child component expects. */}
            <AttackControls onAttackSimulated={triggerRefresh} />
            {/* --- END: FIX --- */}
          </Grid>
          <Grid item xs={12} lg={8}>
            <LiveSecurityLog onAlertClick={handleAlertClick} refreshTrigger={refreshTrigger} />
          </Grid>
          <Grid item xs={12} lg={4}>
            <RealtimeBlocklist refreshTrigger={refreshTrigger} />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      <TechniqueDetailModal
        open={isModalOpen}
        techniqueId={selectedTechniqueId}
        onClose={handleCloseModal}
      />
    </DashboardLayout>
  );
}

export default AttackSimulation;
