import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

// @mui material components
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Custom components
import TechniqueCard from "../TechniqueCard";

// NEW: A much more comprehensive list of techniques relevant to NVR/CCTV security.
const CCTV_RELEVANT_TECHNIQUES = [
  // Initial Access
  "attack-pattern--42e8de7b-37b2-4258-905a-6897815e58e0", // Exploit Public-Facing Application
  "attack-pattern--f488102a-4342-4352-8dea-3f1323bf439c", // Default Credentials
  // Credential Access
  "attack-pattern--09c4c11e-4365-45c9-9f20-a1c1d6ef259e", // Brute Force
  "attack-pattern--a9d4b653-6915-42af-980e-53c459f202b0", // Steal or Forge Kerberos Tickets (often relevant in corporate networks)
  // Defense Evasion
  "attack-pattern--1218e2c3-4242-4823-832c-63a12330528e", // Masquerading
  "attack-pattern--7385dfaf-6886-410b-a603-51651afba22a", // Defacement
  // Discovery
  "attack-pattern--e3a12395-188d-4051-9a16-ea8e14d07b88", // Network Service Scanning
  // Impact
  "attack-pattern--fb8d0267-347e-4158-a621-4b213c32103f", // Data Destruction
  "attack-pattern--9a4f45c6-59a4-469d-ad58-392ca436852e", // Inhibit System Function
];

function TacticColumn({ tactic, searchQuery, onTechniqueClick }) {
  const [techniques, setTechniques] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTechniques = async () => {
      try {
        const token = localStorage.getItem("authToken");
        const response = await fetch(
          `http://localhost:5000/api/threat-intel/techniques/${tactic.shortname}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!response.ok) throw new Error("Failed to fetch techniques.");
        const data = await response.json();

        data.sort((a, b) => {
          const aIsHighlighted = CCTV_RELEVANT_TECHNIQUES.includes(a.id);
          const bIsHighlighted = CCTV_RELEVANT_TECHNIQUES.includes(b.id);
          return bIsHighlighted - aIsHighlighted;
        });

        setTechniques(data);
      } catch (error) {
        console.error(`Error fetching techniques for ${tactic.name}:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTechniques();
  }, [tactic]);

  const filteredTechniques = () => {
    if (!searchQuery) {
      return techniques;
    }
    return techniques.filter((tech) => tech.name.toLowerCase().includes(searchQuery.toLowerCase()));
  };

  return (
    <Grid
      item
      sx={{
        minWidth: 220,
        flexGrow: 1,
        borderLeft: (theme) => `1px solid ${theme.palette.divider}`,
      }}
    >
      <MDBox
        p={1}
        textAlign="center"
        sx={{ position: "sticky", top: 0, bgcolor: "background.paper", zIndex: 1 }}
      >
        <MDTypography variant="button" fontWeight="bold" textTransform="uppercase">
          {tactic.name}
        </MDTypography>
      </MDBox>
      <Divider sx={{ mt: 0 }} />
      <MDBox sx={{ maxHeight: "70vh", overflowY: "auto", p: 1 }}>
        {isLoading ? (
          <MDBox display="flex" justifyContent="center" pt={3}>
            <CircularProgress size={20} />
          </MDBox>
        ) : (
          filteredTechniques().map((tech) => (
            <TechniqueCard
              key={tech.id}
              technique={tech}
              isHighlighted={CCTV_RELEVANT_TECHNIQUES.includes(tech.id)}
              onClick={() => onTechniqueClick(tech)}
            />
          ))
        )}
      </MDBox>
    </Grid>
  );
}

TacticColumn.propTypes = {
  tactic: PropTypes.shape({
    name: PropTypes.string,
    shortname: PropTypes.string,
  }).isRequired,
  searchQuery: PropTypes.string.isRequired,
  onTechniqueClick: PropTypes.func.isRequired,
};

export default TacticColumn;
