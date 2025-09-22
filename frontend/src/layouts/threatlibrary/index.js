import React, { useState, useEffect } from "react";

// @mui material components
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Link from "@mui/material/Link";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";

// Custom components
import TacticColumn from "./components/TacticColumn";
import DescriptionParser from "./components/DescriptionParser";
import ThreatIntelSettings from "./components/ThreatIntelSettings";

// This is our curated list of TACTICS to display as columns.
const RELEVANT_TACTICS = [
  "initial-access",
  "execution",
  "persistence",
  "privilege-escalation",
  "defense-evasion",
  "credential-access",
  "discovery",
  "lateral-movement",
  "impact",
];

// NEW: Helper function to get starred techniques from localStorage.
const getStarredTechniques = () => {
  const saved = localStorage.getItem("starredTechniques");
  return saved ? JSON.parse(saved) : [];
};

function ThreatLibrary() {
  const [tactics, setTactics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedTechnique, setSelectedTechnique] = useState(null);

  // NEW: State for the list of starred technique IDs. Initialize from localStorage.
  const [starredTechniques, setStarredTechniques] = useState(getStarredTechniques);

  // NEW: Function to toggle a technique's star status.
  const toggleStar = (techniqueId) => {
    const newStarred = starredTechniques.includes(techniqueId)
      ? starredTechniques.filter((id) => id !== techniqueId) // Unstar it
      : [...starredTechniques, techniqueId]; // Star it
    setStarredTechniques(newStarred);
    localStorage.setItem("starredTechniques", JSON.stringify(newStarred));
  };

  useEffect(() => {
    const fetchTactics = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch("http://localhost:5000/api/threat-intel/tactics", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) throw new Error("Failed to fetch tactics.");
        const allTactics = await response.json();
        const filteredTactics = allTactics.filter((t) => RELEVANT_TACTICS.includes(t.shortname));
        setTactics(filteredTactics);
      } catch (error) {
        console.error("Error fetching tactics:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTactics();
  }, []);

  const handleOpenModal = (technique) => {
    //added line for checks
    console.log("Selected Technique for Modal:", technique);
    setSelectedTechnique(technique);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedTechnique(null);
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3}>
          {/* MITRE ATT&CK Card */}
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={2}
                px={2}
                variant="gradient"
                bgColor="dark"
                borderRadius="lg"
                coloredShadow="dark"
              >
                <MDTypography variant="h6" color="white">
                  MITRE ATT&CK Threat Matrix
                </MDTypography>
                <MDBox mt={2}>
                  <TextField
                    label="Search Techniques..."
                    variant="outlined"
                    size="small"
                    fullWidth
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    sx={{
                      backgroundColor: "white",
                      borderRadius: "0.5rem",
                      "& .MuiOutlinedInput-root": {
                        "& fieldset": { borderColor: "transparent" },
                        "&:hover fieldset": { borderColor: "transparent" },
                        "&.Mui-focused fieldset": { borderColor: "info.main" },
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
                  <Grid container spacing={0} sx={{ overflowX: "auto", flexWrap: "nowrap", pb: 2 }}>
                    {tactics.map((tactic) => (
                      <TacticColumn
                        key={tactic.shortname}
                        tactic={tactic}
                        searchQuery={searchQuery}
                        onTechniqueClick={handleOpenModal}
                        starredTechniques={starredTechniques}
                      />
                    ))}
                  </Grid>
                )}
              </MDBox>
            </Card>
          </Grid>

          {/* Threat Intelligence Settings Card */}
          <Grid item xs={12}>
            <ThreatIntelSettings />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      {selectedTechnique && (
        <Dialog open={modalOpen} onClose={handleCloseModal} fullWidth maxWidth="md">
          <MDBox display="flex" justifyContent="space-between" alignItems="center">
            <DialogTitle>{selectedTechnique.name}</DialogTitle>
            <IconButton onClick={() => toggleStar(selectedTechnique.id)} sx={{ mr: 2 }}>
              <Icon color={starredTechniques.includes(selectedTechnique.id) ? "info" : "disabled"}>
                star
              </Icon>
            </IconButton>
          </MDBox>
          <DialogContent dividers>
            <DescriptionParser text={selectedTechnique.description} />
            <Link
              href={selectedTechnique.url}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ mt: 2, display: "inline-block" }}
            >
              <MDButton variant="outlined" color="info" size="small">
                View on MITRE ATT&CK Website
              </MDButton>
            </Link>
            <Divider sx={{ my: 2 }} />
            <MDTypography variant="h6" fontSize="1rem" mb={1}>
              Mitigations
            </MDTypography>
            {selectedTechnique.mitigations.map((m) => (
              <MDBox key={m.name} mb={2}>
                <MDTypography variant="subtitle2">{m.name}</MDTypography>
                <DescriptionParser text={m.description} />
              </MDBox>
            ))}
            <Divider sx={{ my: 2 }} />
            <MDTypography variant="h6" fontSize="1rem" mb={1}>
              Known Threat Groups
            </MDTypography>
            <MDBox display="flex" flexWrap="wrap">
              {selectedTechnique.groups.map((g) => (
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
            <Divider sx={{ my: 2 }} />
            <MDTypography variant="h6" fontSize="1rem" mb={1}>
              Associated Software & Malware
            </MDTypography>
            <MDBox display="flex" flexWrap="wrap">
              {selectedTechnique.software.map((s) => (
                <MDBadge
                  key={s.name}
                  badgeContent={s.name}
                  color="secondary"
                  variant="gradient"
                  size="sm"
                  sx={{ mr: 1, mb: 1 }}
                />
              ))}
            </MDBox>
          </DialogContent>
          <DialogActions>
            <MDButton onClick={handleCloseModal} color="secondary">
              Close
            </MDButton>
          </DialogActions>
        </Dialog>
      )}
    </DashboardLayout>
  );
}

export default ThreatLibrary;
