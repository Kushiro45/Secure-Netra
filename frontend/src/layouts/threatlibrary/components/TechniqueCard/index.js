import React from "react";
import PropTypes from "prop-types";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// MODIFIED: The prop is now 'isStarred' for clarity
function TechniqueCard({ technique, isStarred, onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        mb: 1,
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: (theme) => theme.shadows[4],
          backgroundColor: (theme) => theme.palette.action.hover,
        },
        cursor: "pointer",
        // The background color is now slightly different for starred items
        backgroundColor: (theme) =>
          isStarred ? theme.palette.info.light : theme.palette.transparent.main,
      }}
    >
      <MDBox p={1.5} display="flex" alignItems="center">
        {/* The star is now shown based on the isStarred prop */}
        {isStarred && (
          <Icon sx={{ mr: 1 }} color="info" fontSize="small">
            star
          </Icon>
        )}
        <MDTypography variant="caption" fontWeight="medium">
          {technique.name}
        </MDTypography>
      </MDBox>
    </Card>
  );
}

TechniqueCard.propTypes = {
  technique: PropTypes.shape({
    id: PropTypes.string,
    name: PropTypes.string,
  }).isRequired,
  // MODIFIED: Prop name changed
  isStarred: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default TechniqueCard;
