import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Divider,
  Link,
  CircularProgress,
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDButton from "components/MDButton";
import DescriptionParser from "layouts/threatlibrary/components/DescriptionParser";

// --- START: IMPORT THE CENTRALIZED API CLIENT ---
// This ensures the API call is secure (HTTPS) and handles authentication automatically.
import apiClient from "C:/Users/User/Downloads/project/testing2/Cyber-Challenge-CCTV-Cyber-Warriors/frontend/src/apiClient.js"; // Note: Adjust this path if your apiClient.js is located elsewhere
// --- END: IMPORT THE CENTRALIZED API CLIENT ---

function TechniqueDetailModal({ open, techniqueId, onClose }) {
  const [technique, setTechnique] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    // This essential logic to reset state on close is preserved.
    if (!open) {
      setTechnique(null);
      return;
    }

    if (techniqueId) {
      // --- REFACTORED to use apiClient for a secure, clean HTTPS request ---
      const fetchTechniqueDetails = async () => {
        setIsLoading(true);
        try {
          // Replaced the manual 'fetch' with our smart apiClient.
          // It automatically handles the HTTPS URL, auth token, and headers.
          const data = await apiClient(`/api/threat-intel/technique/${techniqueId}`);
          setTechnique(data);
        } catch (error) {
          // The component's specific error handling pattern is preserved.
          // It sets an object that the UI can render as an error message.
          console.error("Failed to fetch technique details:", error);
          setTechnique({
            name: "Error",
            description: error.message || "Failed to connect to the server.",
          });
        } finally {
          // The loading state logic is preserved.
          setIsLoading(false);
        }
      };
      fetchTechniqueDetails();
    }
  }, [open, techniqueId]); // The dependencies are correctly preserved.

  // The component's JSX (visual structure) is completely unchanged.
  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      {isLoading ? (
        <MDBox display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </MDBox>
      ) : technique ? (
        <>
          <DialogTitle>{technique.name || "Technique Details"}</DialogTitle>
          <DialogContent dividers>
            <DescriptionParser text={technique.description} />
            {technique.url && (
              <Link
                href={technique.url}
                target="_blank"
                rel="noopener noreferrer"
                sx={{ mt: 2, display: "inline-block" }}
              >
                <MDButton variant="outlined" color="info" size="small">
                  View on MITRE ATT&CK Website
                </MDButton>
              </Link>
            )}
            {technique.mitigations?.length > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <MDTypography variant="h6" fontSize="1rem" mb={1}>
                  Mitigations
                </MDTypography>
              </>
            )}
            {technique.mitigations?.map((m) => (
              <MDBox key={m.name} mb={2}>
                <MDTypography variant="subtitle2">{m.name}</MDTypography>
                <DescriptionParser text={m.description} />
              </MDBox>
            ))}
            {technique.groups?.length > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <MDTypography variant="h6" fontSize="1rem" mb={1}>
                  Known Threat Groups
                </MDTypography>
              </>
            )}
            <MDBox display="flex" flexWrap="wrap">
              {technique.groups?.map((g) => (
                <MDBadge
                  key={g.name}
                  badgeContent={g.name}
                  color="error"
                  variant="gradient"
                  size="sm"
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </MDBox>
          </DialogContent>
          <DialogActions>
            <MDButton onClick={onClose} color="secondary">
              Close
            </MDButton>
          </DialogActions>
        </>
      ) : null}
    </Dialog>
  );
}

TechniqueDetailModal.propTypes = {
  open: PropTypes.bool.isRequired,
  techniqueId: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};

export default TechniqueDetailModal;
