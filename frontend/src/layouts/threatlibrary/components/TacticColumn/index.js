import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import apiClient from "apiClient"; // IMPORTED

// @mui material components
import Grid from "@mui/material/Grid";
import Divider from "@mui/material/Divider";
import CircularProgress from "@mui/material/CircularProgress";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Custom components
import TechniqueCard from "../TechniqueCard";

function TacticColumn({ tactic, searchQuery, onTechniqueClick, starredTechniques }) {
  const [techniques, setTechniques] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTechniques = async () => {
      try {
        // REPLACED FETCH
        const data = await apiClient(`/api/threat-intel/techniques/${tactic.shortname}`);

        data.sort((a, b) => {
          const aIsStarred = starredTechniques.includes(a.id);
          const bIsStarred = starredTechniques.includes(b.id);
          return bIsStarred - aIsStarred;
        });
        setTechniques(data);
      } catch (error) {
        console.error(`Error fetching techniques for ${tactic.name}:`, error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchTechniques();
  }, [tactic, starredTechniques]);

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
              isStarred={starredTechniques.includes(tech.id)}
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
  starredTechniques: PropTypes.arrayOf(PropTypes.string).isRequired,
};

export default TacticColumn;
