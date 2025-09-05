import React from "react";
import PropTypes from "prop-types";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

function TechniqueCard({ technique, isHighlighted, onClick }) {
  return (
    <Card
      onClick={onClick}
      sx={{
        mb: 1,
        "&:hover": {
          transform: "translateY(-2px)",
          boxShadow: (theme) => theme.shadows[4],
        },
        cursor: "pointer",
        border: (theme) => (isHighlighted ? `1px solid ${theme.palette.info.main}` : "none"),
        backgroundColor: (theme) =>
          isHighlighted ? theme.palette.info.light : theme.palette.transparent.main,
      }}
    >
      <MDBox p={1.5} display="flex" alignItems="center">
        {isHighlighted && (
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
  isHighlighted: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default TechniqueCard;
