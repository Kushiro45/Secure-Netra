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

function TechniqueDetailModal({ open, techniqueId, onClose }) {
  const [technique, setTechnique] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!open) {
      setTechnique(null);
      return;
    }
    if (techniqueId) {
      const fetchTechniqueDetails = async () => {
        setIsLoading(true);
        const token = localStorage.getItem("authToken");
        try {
          const response = await fetch(
            `http://localhost:5000/api/threat-intel/technique/${techniqueId}`,
            { headers: { Authorization: `Bearer ${token}` } }
          );
          if (response.ok) {
            setTechnique(await response.json());
          } else {
            setTechnique({
              name: "Error",
              description: `Could not load details for technique ID: ${techniqueId}`,
            });
          }
        } catch (error) {
          console.error("Failed to fetch technique details:", error);
          setTechnique({ name: "Error", description: "Failed to connect to the server." });
        } finally {
          setIsLoading(false);
        }
      };
      fetchTechniqueDetails();
    }
  }, [open, techniqueId]);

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
