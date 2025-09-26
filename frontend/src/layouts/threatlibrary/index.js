import React, { useState, useEffect } from "react";
import apiClient from "apiClient";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import TextField from "@mui/material/TextField";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Accordion from "@mui/material/Accordion";
import AccordionSummary from "@mui/material/AccordionSummary";
import AccordionDetails from "@mui/material/AccordionDetails";
import Chip from "@mui/material/Chip";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Custom components
import TacticColumn from "./components/TacticColumn";
import DescriptionParser from "./components/DescriptionParser";
import ThreatIntelSettings from "./components/ThreatIntelSettings";

const RELEVANT_TACTICS = [
  "credential-access",
  "defense-evasion",
  "discovery",
  "execution",
  "impact",
  "initial-access",
  "lateral-movement",
];

const getStarredTechniques = () => {
  const saved = localStorage.getItem("starredTechniques");
  return saved ? JSON.parse(saved) : [];
};

function ThreatLibrary() {
  const [tactics, setTactics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTechnique, setSelectedTechnique] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [starredTechniques, setStarredTechniques] = useState(getStarredTechniques);

  const toggleStar = (techniqueId) => {
    const newStarred = starredTechniques.includes(techniqueId)
      ? starredTechniques.filter((id) => id !== techniqueId)
      : [...starredTechniques, techniqueId];
    setStarredTechniques(newStarred);
    localStorage.setItem("starredTechniques", JSON.stringify(newStarred));
  };

  useEffect(() => {
    const fetchTactics = async () => {
      try {
        const allTactics = await apiClient("/api/threat-intel/tactics");
        const filteredTactics = allTactics
          .filter((t) => RELEVANT_TACTICS.includes(t.shortname))
          .sort(
            (a, b) => RELEVANT_TACTICS.indexOf(a.shortname) - RELEVANT_TACTICS.indexOf(b.shortname)
          );
        setTactics(filteredTactics);
      } catch (error) {
        console.error("Error fetching tactics:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTactics();
  }, []);

  const handleOpenDialog = (technique) => {
    setSelectedTechnique(technique);
    setDialogOpen(true);
    setActiveTab(0);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedTechnique(null);
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={2}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
              >
                <MDTypography variant="h6" color="white">
                  MITRE ATT&CK Threat Matrix
                </MDTypography>
                <MDBox mt={2}>
                  {/* === FINAL POLISHED VERSION HERE === */}
                  <TextField
                    label="Search Techniques..."
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                      // Style the input field itself (background, border, etc.)
                      "& .MuiOutlinedInput-root": {
                        backgroundColor: "rgba(255, 255, 255, 0.95)",
                        borderRadius: "0.5rem",
                        "& fieldset": { borderColor: "transparent" },
                        "&:hover fieldset": { borderColor: "rgba(255, 255, 255, 0.7)" },
                        "&.Mui-focused fieldset": { borderColor: "white" },
                        "& .MuiInputBase-input": { color: "black" },
                      },

                      // Style the label in its default state (inside the input)
                      "& .MuiInputLabel-root": {
                        color: "white",
                      },

                      // Style the label ONLY when it's shrunk (moved up)
                      "& .MuiInputLabel-shrink": {
                        color: "rgba(255, 255, 255, 1)", // ✅ NEW COLOR for shrunk state
                        transform: "translate(14px, -12px) scale(0.75)", // Keep the higher position
                      },
                    }}
                  />
                </MDBox>
              </MDBox>
              <MDBox p={2}>
                {isLoading ? (
                  <MDBox display="flex" justifyContent="center" alignItems="center" py={5}>
                    <CircularProgress color="info" />
                    <MDTypography ml={2}>Loading MITRE ATT&CK Framework...</MDTypography>
                  </MDBox>
                ) : (
                  <Grid container spacing={2} sx={{ overflowX: "auto", flexWrap: "nowrap", pb: 2 }}>
                    {tactics.map((tactic) => (
                      <TacticColumn
                        key={tactic.shortname}
                        tactic={tactic}
                        searchQuery={searchQuery}
                        onTechniqueClick={handleOpenDialog}
                        starredTechniques={starredTechniques}
                      />
                    ))}
                  </Grid>
                )}
              </MDBox>
            </Card>
          </Grid>
          <Grid item xs={12}>
            <ThreatIntelSettings />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      {selectedTechnique && (
        <Dialog open={dialogOpen} onClose={handleCloseDialog} fullWidth maxWidth="md">
          <DialogTitle sx={{ p: 0 }}>
            <MDBox p={2} display="flex" justifyContent="space-between" alignItems="center">
              <MDBox>
                <MDTypography variant="h5">{selectedTechnique.name}</MDTypography>
                <MDTypography variant="subtitle2" color="textSecondary">
                  {selectedTechnique.id}
                </MDTypography>
              </MDBox>
              <IconButton onClick={() => toggleStar(selectedTechnique.id)}>
                <Icon
                  color={starredTechniques.includes(selectedTechnique.id) ? "info" : "disabled"}
                >
                  star
                </Icon>
              </IconButton>
            </MDBox>
          </DialogTitle>

          <DialogContent dividers sx={{ p: 0 }}>
            <Tabs value={activeTab} onChange={handleTabChange} variant="fullWidth">
              <Tab icon={<InfoOutlinedIcon />} iconPosition="start" label="Overview" />
              <Tab icon={<ShieldOutlinedIcon />} iconPosition="start" label="Mitigations" />
              <Tab icon={<GroupsOutlinedIcon />} iconPosition="start" label="Groups & Software" />
            </Tabs>
            <Divider />
            <MDBox p={2}>
              {activeTab === 0 && (
                <MDBox>
                  <DescriptionParser text={selectedTechnique.description} />
                  <Link
                    href={selectedTechnique.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ mt: 3, display: "inline-block" }}
                  >
                    <MDButton variant="outlined" color="info" size="small">
                      View on MITRE ATT&CK Website
                    </MDButton>
                  </Link>
                </MDBox>
              )}

              {activeTab === 1 && (
                <MDBox>
                  {selectedTechnique.mitigations.map((m) => (
                    <Accordion key={m.name}>
                      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                        <MDTypography variant="subtitle1" fontWeight="medium">
                          {m.name}
                        </MDTypography>
                      </AccordionSummary>
                      <AccordionDetails>
                        <DescriptionParser text={m.description} />
                      </AccordionDetails>
                    </Accordion>
                  ))}
                </MDBox>
              )}

              {activeTab === 2 && (
                <MDBox>
                  <MDTypography variant="h6" fontSize="1rem" mb={1}>
                    Known Threat Groups
                  </MDTypography>
                  <MDBox display="flex" flexWrap="wrap" gap={1}>
                    {selectedTechnique.groups.map((g) => (
                      <Chip key={g.name} label={g.name} color="error" />
                    ))}
                  </MDBox>
                  <Divider sx={{ my: 2 }} />
                  <MDTypography variant="h6" fontSize="1rem" mb={1}>
                    Associated Software & Malware
                  </MDTypography>
                  <MDBox display="flex" flexWrap="wrap" gap={1}>
                    {selectedTechnique.software.map((s) => (
                      <Chip key={s.name} label={s.name} color="secondary" />
                    ))}
                  </MDBox>
                </MDBox>
              )}
            </MDBox>
          </DialogContent>

          <DialogActions>
            <MDButton onClick={handleCloseDialog} color="secondary">
              Close
            </MDButton>
          </DialogActions>
        </Dialog>
      )}
    </DashboardLayout>
  );
}

export default ThreatLibrary;
