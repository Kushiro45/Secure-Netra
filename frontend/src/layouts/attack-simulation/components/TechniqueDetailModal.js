/**
 * TechniqueDetailModal: Displays MITRE ATT&CK technique details in a tabbed interface.
 * Fetches data from the API and presents an overview, mitigations (in an accordion), and threat groups.
 */

// React and PropTypes imports
import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

// Material-UI components
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  AppBar,
  Tabs,
  Tab,
  Icon,
  Link,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDButton from "components/MDButton";

// Custom components and API client
import DescriptionParser from "layouts/threatlibrary/components/DescriptionParser";
import apiClient from "apiClient";

// Helper component to render the content of a single tab.
function TabPanel(props) {
  const { children, value, index } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`technique-tabpanel-${index}`}
      aria-labelledby={`technique-tab-${index}`}
      // 2. Removed the `{...other}` prop spread.
    >
      {value === index && <MDBox sx={{ p: 3 }}>{children}</MDBox>}
    </div>
  );
}

// PropTypes validation for the TabPanel component.
TabPanel.propTypes = {
  children: PropTypes.node,
  index: PropTypes.number.isRequired,
  value: PropTypes.number.isRequired,
};

function TechniqueDetailModal({ open, techniqueId, onClose }) {
  const [technique, setTechnique] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  useEffect(() => {
    if (!open) {
      setTechnique(null);
      setActiveTab(0);
      return;
    }

    if (techniqueId) {
      const fetchTechniqueDetails = async () => {
        setIsLoading(true);
        try {
          const data = await apiClient(`/api/threat-intel/technique/${techniqueId}`);
          setTechnique(data);
        } catch (error) {
          console.error("Failed to fetch technique details:", error);
          setTechnique({
            name: "Error",
            description: error.message || "Could not connect to the server.",
          });
        } finally {
          setIsLoading(false);
        }
      };
      fetchTechniqueDetails();
    }
  }, [open, techniqueId]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" scroll="paper">
      {isLoading ? (
        <MDBox display="flex" justifyContent="center" alignItems="center" height="400px">
          <CircularProgress />
        </MDBox>
      ) : technique ? (
        <>
          <DialogTitle sx={{ pb: 1 }}>
            <MDTypography variant="h5">{technique.name || "Technique Details"}</MDTypography>
            <MDTypography variant="caption">{technique.id}</MDTypography>
          </DialogTitle>

          <AppBar position="static" color="default" sx={{ boxShadow: "none" }}>
            {/* --- START: PRETTIER FIX --- */}
            {/* The properties for the Tabs component are now on separate lines */}
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              textColor="inherit"
              variant="fullWidth"
            >
              {/* --- END: PRETTIER FIX --- */}
              <Tab icon={<Icon>visibility</Icon>} label="Overview" />
              <Tab icon={<Icon>shield</Icon>} label="Mitigations" />
              <Tab icon={<Icon>groups</Icon>} label="Groups & Software" />
            </Tabs>
          </AppBar>

          <DialogContent dividers sx={{ p: 0, bgcolor: "background.default" }}>
            {/* Overview Tab */}
            <TabPanel value={activeTab} index={0}>
              <DescriptionParser text={technique.description} />
              {technique.url && (
                <MDBox mt={2}>
                  <Link href={technique.url} target="_blank" rel="noopener noreferrer">
                    <MDButton variant="outlined" color="info" size="small">
                      View on MITRE ATT&CK Website
                    </MDButton>
                  </Link>
                </MDBox>
              )}
            </TabPanel>

            {/* Mitigations Tab with Accordion */}
            <TabPanel value={activeTab} index={1}>
              {technique.mitigations?.length > 0 ? (
                technique.mitigations.map((m) => (
                  <Accordion
                    key={m.id || m.name}
                    sx={{
                      boxShadow: "none",
                      "&:before": { display: "none" },
                      "&.Mui-expanded": { margin: 0 },
                    }}
                  >
                    <AccordionSummary
                      expandIcon={<Icon>expand_more</Icon>}
                      aria-controls={`${m.id}-content`}
                      id={`${m.id}-header`}
                    >
                      <MDTypography variant="subtitle2" fontWeight="medium">
                        {m.name}
                      </MDTypography>
                    </AccordionSummary>
                    <AccordionDetails>
                      <DescriptionParser text={m.description} />
                    </AccordionDetails>
                  </Accordion>
                ))
              ) : (
                <MDTypography variant="body2">
                  No mitigations are documented for this technique.
                </MDTypography>
              )}
            </TabPanel>

            {/* Groups & Software Tab */}
            <TabPanel value={activeTab} index={2}>
              <MDTypography variant="h6" fontSize="1rem" mb={1}>
                Known Threat Groups
              </MDTypography>
              {technique.groups?.length > 0 ? (
                <MDBox display="flex" flexWrap="wrap" gap={1}>
                  {technique.groups.map((g) => (
                    <MDBadge
                      key={g.id || g.name}
                      badgeContent={g.name}
                      color="error"
                      variant="gradient"
                      size="sm"
                      container
                    />
                  ))}
                </MDBox>
              ) : (
                <MDTypography variant="body2">
                  No threat groups are known to use this technique.
                </MDTypography>
              )}
            </TabPanel>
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
