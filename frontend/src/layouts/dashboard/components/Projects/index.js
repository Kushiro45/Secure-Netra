// frontend/src/layouts/dashboard/components/Projects/index.js

import { useState, useEffect } from "react";
import { Link } from "react-router-dom"; // 1. ADD THIS IMPORT

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton"; // Make sure MDButton is imported

// Material Dashboard 2 React examples
import DataTable from "examples/Tables/DataTable";

// Data
import data from "layouts/dashboard/components/Projects/data";

// API Client
import apiClient from "apiClient"; // Make sure apiClient is imported

function Projects() {
  const { columns, rows: initialRows } = data();
  const [menu, setMenu] = useState(null);
  const [cameraRows, setCameraRows] = useState(initialRows);

  useEffect(() => {
    const fetchCameras = async () => {
      try {
        const cameras = await apiClient("/api/cameras");
        const newRows = cameras.map((camera) => ({
          name: (
            <MDTypography variant="button" fontWeight="medium">
              {camera.name}
            </MDTypography>
          ),
          status: (
            <MDTypography variant="caption" color="text" fontWeight="medium">
              Online
            </MDTypography>
          ),
          action: (
            // 2. THIS IS THE MAIN CHANGE
            // Replace the old action with a button that links to the new detail page.
            <MDButton component={Link} to={`/camera/${camera.id}`} variant="text" color="info">
              VIEW & PLAYBACK
            </MDButton>
          ),
        }));
        setCameraRows(newRows);
      } catch (error) {
        console.error("Failed to fetch cameras:", error);
        // You might want to show a notification here
      }
    };

    fetchCameras();
  }, []);

  const openMenu = ({ currentTarget }) => setMenu(currentTarget);
  const closeMenu = () => setMenu(null);

  const renderMenu = (
    <Menu
      id="simple-menu"
      anchorEl={menu}
      anchorOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "right",
      }}
      open={Boolean(menu)}
      onClose={closeMenu}
    >
      <MenuItem onClick={closeMenu}>Action</MenuItem>
      <MenuItem onClick={closeMenu}>Another action</MenuItem>
      <MenuItem onClick={closeMenu}>Something else</MenuItem>
    </Menu>
  );

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            Camera Feeds
          </MDTypography>
          <MDBox display="flex" alignItems="center" lineHeight={0}>
            <Icon
              sx={{
                fontWeight: "bold",
                color: ({ palette: { info } }) => info.main,
                mt: -0.5,
              }}
            >
              done
            </Icon>
            <MDTypography variant="button" fontWeight="regular" color="text">
              &nbsp;<strong>{cameraRows.length} cameras</strong> online
            </MDTypography>
          </MDBox>
        </MDBox>
        <MDBox color="text" px={2}>
          <Icon sx={{ cursor: "pointer", fontWeight: "bold" }} fontSize="small" onClick={openMenu}>
            more_vert
          </Icon>
        </MDBox>
        {renderMenu}
      </MDBox>
      <MDBox>
        <DataTable
          table={{ columns, rows: cameraRows }}
          showTotalEntries={false}
          isSorted={false}
          noEndBorder
          entriesPerPage={false}
        />
      </MDBox>
    </Card>
  );
}

export default Projects;
