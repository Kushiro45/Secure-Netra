import React from "react";
import PropTypes from "prop-types";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Chip from "@mui/material/Chip"; // NEW: For info pills
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined"; // NEW: Icon for pills
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined"; // NEW: Icon for pills

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

function TechniqueCard({ technique, isStarred, onClick }) {
  // Calculate counts for the info pills
  const mitigationCount = technique.mitigations?.length || 0;
  const groupCount = technique.groups?.length || 0;

  return (
    <Card
      onClick={onClick}
      sx={{
        mb: 1,
        transition: "transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out",
        "&:hover": {
          transform: "translateY(-3px)",
          boxShadow: (theme) => theme.shadows[6],
          backgroundColor: (theme) => theme.palette.action.hover,
        },
        cursor: "pointer",
        backgroundColor: (theme) =>
          isStarred ? theme.palette.info.light : theme.palette.background.default,
      }}
    >
      {/* PRETTIER FIX: The props for this MDBox are now on separate lines */}
      <MDBox
        p={1.5}
        display="flex"
        flexDirection="column"
        justifyContent="space-between"
        minHeight="90px"
      >
        {/* Top Section: Title and ID */}
        <MDBox>
          <MDBox display="flex" alignItems="center">
            {isStarred && (
              <Icon sx={{ mr: 0.5 }} color="info" fontSize="small">
                star
              </Icon>
            )}
            <MDTypography variant="button" fontWeight="bold">
              {technique.name}
            </MDTypography>
          </MDBox>
          <MDTypography variant="caption" color="textSecondary">
            {technique.id}
          </MDTypography>
        </MDBox>

        {/* Bottom Section: Info Pills */}
        <MDBox display="flex" gap={0.5} mt={1}>
          {mitigationCount > 0 && (
            <Chip
              icon={<ShieldOutlinedIcon />}
              label={mitigationCount}
              size="small"
              variant="outlined"
              color="success"
            />
          )}
          {groupCount > 0 && (
            <Chip
              icon={<GroupsOutlinedIcon />}
              label={groupCount}
              size="small"
              variant="outlined"
              color="error"
            />
          )}
        </MDBox>
      </MDBox>
    </Card>
  );
}

TechniqueCard.propTypes = {
  technique: PropTypes.shape({
    id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    // NEW: Add these to propTypes for validation
    mitigations: PropTypes.arrayOf(PropTypes.object),
    groups: PropTypes.arrayOf(PropTypes.object),
  }).isRequired,
  isStarred: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
};

export default TechniqueCard;
