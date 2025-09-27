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

// --- START: KEY CHANGE ---
// 1. Import the detailed modal component you want to use.
import TechniqueDetailModal from "layouts/attack-simulation/components/TechniqueDetailModal";
// --- END: KEY CHANGE ---

function AttackSimulation() {
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // --- START: KEY CHANGE ---
  // 2. Add state to manage the new detailed modal's visibility and selected technique.
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTechniqueId, setSelectedTechniqueId] = useState(null);

  // 3. Create a handler that receives the ID from the LiveSecurityLog,
  //    sets the state, and opens the modal.
  const handleAlertClick = (techniqueId) => {
    setSelectedTechniqueId(techniqueId);
    setIsModalOpen(true);
  };

  // 4. Create a handler to close the modal.
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedTechniqueId(null); // Clear the ID when closing
  };
  // --- END: KEY CHANGE ---

  const triggerRefresh = () => {
    setRefreshTrigger((prev) => prev + 1); // Increment to trigger useEffect in children
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            {/* The AttackControls component can now trigger a refresh */}
            <AttackControls onAttackRun={triggerRefresh} />
          </Grid>
          <Grid item xs={12} lg={8}>
            {/* --- START: KEY CHANGE --- */}
            {/* 5. Pass the new handler function to the onAlertClick prop. */}
            <LiveSecurityLog onAlertClick={handleAlertClick} refreshTrigger={refreshTrigger} />
            {/* --- END: KEY CHANGE --- */}
          </Grid>
          <Grid item xs={12} lg={4}>
            <RealtimeBlocklist refreshTrigger={refreshTrigger} />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      {/* --- START: KEY CHANGE --- */}
      {/* 6. Render the detailed modal, controlled by the state you created. */}
      <TechniqueDetailModal
        open={isModalOpen}
        techniqueId={selectedTechniqueId}
        onClose={handleCloseModal}
      />
      {/* --- END: KEY CHANGE --- */}
    </DashboardLayout>
  );
}

export default AttackSimulation;
