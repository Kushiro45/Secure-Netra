import React, { useState } from "react";
import PropTypes from "prop-types";
import { Card, Grid, Tabs, Tab, Icon, CircularProgress, Fade, Box } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import apiClient from "apiClient.js";

// Data structure is unchanged
const attackScenarios = [
  {
    category: "Credential & Access Attacks",
    attacks: [
      {
        key: "brute-force",
        name: "Brute Force",
        description: "Simulates rapid, repeated login failures from a single IP address.",
        icon: "lock",
      },
      {
        key: "credential-stuffing",
        name: "Credential Stuffing",
        description: "Simulates login failures from multiple IPs using common credentials.",
        icon: "people",
      },
      {
        key: "sql-injection",
        name: "SQL Injection",
        description: "Attempts a login with a known malicious SQL injection payload.",
        icon: "code",
      },
      {
        key: "insider-threat",
        name: "Insider Threat",
        description: "A non-admin user attempts to access restricted admin resources.",
        icon: "security",
      },
    ],
  },
  {
    category: "Network & Reconnaissance",
    attacks: [
      {
        key: "geofence-violation",
        name: "Geofence Violation",
        description: "Simulates a login attempt from a country on the blocklist.",
        icon: "public",
      },
      {
        key: "port-scan",
        name: "Port Scan",
        description: "Simulates connection attempts to multiple common service ports.",
        icon: "radar",
      },
      {
        key: "known-c2",
        name: "Known C2 Contact",
        description: "A known malicious IP from threat intel attempts to access the system.",
        icon: "cloud_queue",
      },
    ],
  },
  {
    category: "System & Application",
    attacks: [
      {
        key: "log-tampering",
        name: "Log Tampering",
        description: "Triggers a honeypot by attempting to access a fake log-clearing API.",
        icon: "delete_sweep",
      },
      {
        key: "camera-tampering",
        name: "Camera Tampering",
        description: "Triggers a honeypot by trying to access a restricted camera endpoint.",
        icon: "videocam_off",
      },
      {
        key: "data-exfiltration",
        name: "Data Exfiltration",
        description: "Generates an anomaly alert for an unusually large data transfer.",
        icon: "upload_file",
      },
    ],
  },
];

// --- START: CORRECTED ATTACK CARD COMPONENT ---
function AttackCard({ attack, onSimulate, isSimulatingGlobal }) {
  const [cardState, setCardState] = useState("idle");

  const handleSimulate = async () => {
    setCardState("loading");
    const success = await onSimulate(attack.key);
    setCardState(success ? "success" : "error");
    setTimeout(() => setCardState("idle"), 2500);
  };

  return (
    <Grid item xs={12} sm={6} md={4} lg={3}>
      <Card sx={{ height: "100%" }}>
        <MDBox p={2} sx={{ height: "100%", position: "relative" }}>
          {/* 
            =======================================================
            === THE FIX IS HERE in the 'sx' prop of this Box    ===
            =======================================================
            - 'pointerEvents' makes the layer non-clickable when idle.
            - 'backgroundColor' and 'backdropFilter' add a nice visual effect when active.
          */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "center",
              textAlign: "center",
              p: 2,
              zIndex: 2,
              borderRadius: "inherit", // Match card's border radius
              pointerEvents: cardState === "idle" ? "none" : "auto",
              backgroundColor: cardState !== "idle" ? "rgba(255, 255, 255, 0.85)" : "transparent",
              backdropFilter: cardState !== "idle" ? "blur(2px)" : "none",
              transition: "background-color 0.3s ease, backdrop-filter 0.3s ease",
            }}
          >
            <Fade in={cardState !== "idle"} timeout={300}>
              <MDBox>
                {cardState === "loading" && <CircularProgress color="info" />}
                {cardState === "success" && (
                  <Icon color="success" sx={{ fontSize: "3rem !important" }}>
                    check_circle
                  </Icon>
                )}
                {cardState === "error" && (
                  <Icon color="error" sx={{ fontSize: "3rem !important" }}>
                    error
                  </Icon>
                )}
                <MDTypography variant="h6" mt={2} textTransform="capitalize">
                  {cardState}...
                </MDTypography>
              </MDBox>
            </Fade>
          </Box>

          <Box
            sx={{
              visibility: cardState === "idle" ? "visible" : "hidden",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              height: "100%",
            }}
          >
            <Box>
              <MDBox>
                <Icon fontSize="large" color="info">
                  {attack.icon}
                </Icon>
              </MDBox>
              <MDTypography variant="h6" fontWeight="medium" mt={2}>
                {attack.name}
              </MDTypography>
              <MDTypography variant="body2" color="text" mb={2}>
                {attack.description}
              </MDTypography>
            </Box>
            <Box>
              <MDButton
                variant="gradient"
                color="info"
                fullWidth
                onClick={handleSimulate}
                disabled={isSimulatingGlobal}
              >
                Launch Simulation
              </MDButton>
            </Box>
          </Box>
        </MDBox>
      </Card>
    </Grid>
  );
}

AttackCard.propTypes = {
  attack: PropTypes.object.isRequired,
  onSimulate: PropTypes.func.isRequired,
  isSimulatingGlobal: PropTypes.bool.isRequired,
};

// Main component is unchanged
function AttackControls({ onAttackSimulated }) {
  const [activeTab, setActiveTab] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleSimulateAttack = async (attackKey) => {
    setIsSimulating(true);
    try {
      await apiClient("/api/simulate/attack", {
        method: "POST",
        body: JSON.stringify({ type: attackKey }),
      });
      onAttackSimulated();
      return true;
    } catch (error) {
      console.error(`Error simulating ${attackKey}:`, error);
      return false;
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <Card>
      <MDBox borderBottom="1px solid rgba(0, 0, 0, 0.125)">
        <Tabs value={activeTab} onChange={handleTabChange} textColor="inherit" variant="fullWidth">
          {attackScenarios.map((scenario, index) => (
            <Tab
              key={index}
              label={scenario.category}
              sx={{ textTransform: "none", fontSize: "0.875rem" }}
            />
          ))}
        </Tabs>
      </MDBox>
      <MDBox p={3}>
        <Grid container spacing={3} sx={{ justifyContent: "center" }}>
          {attackScenarios[activeTab].attacks.map((attack) => (
            <AttackCard
              key={attack.key}
              attack={attack}
              onSimulate={handleSimulateAttack}
              isSimulatingGlobal={isSimulating}
            />
          ))}
        </Grid>
      </MDBox>
    </Card>
  );
}

AttackControls.propTypes = {
  onAttackSimulated: PropTypes.func.isRequired,
};

export default AttackControls;
