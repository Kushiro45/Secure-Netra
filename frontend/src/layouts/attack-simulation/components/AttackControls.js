import React, { useState } from "react";
import PropTypes from "prop-types";
import { Card, Grid, Tooltip } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This ensures all API calls are consistent, secure, and use the HTTPS endpoint from your .env file.
import apiClient from "C:/Users/User/Downloads/project/testing2/Cyber-Challenge-CCTV-Cyber-Warriors/frontend/src/apiClient.js"; // Note: Adjust this path if your apiClient.js is located elsewhere
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

const attackScenarios = [
  {
    category: "Credential & Access Attacks",
    attacks: [
      {
        key: "brute-force",
        name: "Brute Force",
        tooltip: "Simulates many failed logins from one IP.",
      },
      {
        key: "credential-stuffing",
        name: "Credential Stuffing",
        tooltip: "Simulates failed logins from multiple IPs.",
      },
      {
        key: "sql-injection",
        name: "SQL Injection",
        tooltip: "Attempts a login with a malicious SQL payload.",
      },
      {
        key: "insider-threat",
        name: "Insider Threat",
        tooltip: "A normal user tries to access admin resources.",
      },
    ],
  },
  {
    category: "Network & Reconnaissance",
    attacks: [
      {
        key: "geofence-violation",
        name: "Geofence Violation",
        tooltip: "A login attempt from a blocked country.",
      },
      {
        key: "port-scan",
        name: "Port Scan",
        tooltip: "Simulates rapid connection attempts to multiple ports.",
      },
      {
        key: "known-c2",
        name: "Known C2 Contact",
        tooltip: "A known malicious IP from threat intel is blocked.",
      },
    ],
  },
  {
    category: "System & Application",
    attacks: [
      {
        key: "log-tampering",
        name: "Log Tampering",
        tooltip: "An attempt to access a fake log-clearing API.",
      },
      {
        key: "camera-tampering",
        name: "Camera Tampering",
        tooltip: "Flags a camera's health as anomalous.",
      },
      {
        key: "data-exfiltration",
        name: "Data Exfiltration",
        tooltip: "Generates an alert for unusual data transfer.",
      },
    ],
  },
];

function AttackControls({ onAttackSimulated }) {
  const [loadingAttack, setLoadingAttack] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, color: "info", message: "" });
  const openSnackbar = (color, message) => setSnackbar({ open: true, color, message });
  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });

  // --- REFACTORED to use apiClient for a secure, clean HTTPS request ---
  const handleSimulateAttack = async (attackKey) => {
    setLoadingAttack(attackKey);
    try {
      // Replaced the manual 'fetch' with our smart apiClient.
      // It automatically handles the HTTPS URL, authentication token, headers, and error checking.
      const data = await apiClient("/api/simulate/attack", {
        method: "POST",
        body: JSON.stringify({ type: attackKey }),
      });

      // All existing success logic is preserved.
      openSnackbar("success", data.message);
      onAttackSimulated();
    } catch (error) {
      // All existing error handling is preserved.
      console.error(`Error simulating ${attackKey}:`, error);
      openSnackbar("error", `Error: ${error.message}`);
    } finally {
      // All existing state cleanup is preserved.
      setLoadingAttack(null);
    }
  };

  return (
    // The component's JSX (visual structure) is completely unchanged.
    <>
      <Card>
        <MDBox p={2}>
          <MDTypography variant="h5">Attack Simulation Controls</MDTypography>
          {attackScenarios.map((scenario) => (
            <MDBox key={scenario.category} mt={2}>
              <MDTypography variant="subtitle2" color="text" fontWeight="medium">
                {scenario.category}
              </MDTypography>
              <Grid container spacing={1} mt={0.5}>
                {scenario.attacks.map((attack) => (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={attack.key}>
                    <Tooltip title={attack.tooltip} placement="top">
                      <MDBox>
                        <MDButton
                          variant="gradient"
                          color="error"
                          fullWidth
                          onClick={() => handleSimulateAttack(attack.key)}
                          disabled={!!loadingAttack}
                        >
                          {loadingAttack === attack.key ? "Simulating..." : attack.name}
                        </MDButton>
                      </MDBox>
                    </Tooltip>
                  </Grid>
                ))}
              </Grid>
            </MDBox>
          ))}
        </MDBox>
      </Card>
      <MDSnackbar
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="Attack Simulation"
        content={snackbar.message}
        dateTime=""
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </>
  );
}

AttackControls.propTypes = { onAttackSimulated: PropTypes.func.isRequired };
export default AttackControls;
