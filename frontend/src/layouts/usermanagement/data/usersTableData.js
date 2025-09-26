// frontend/src/layouts/usermanagement/data/usersTableData.js

/* eslint-disable react/prop-types */
/* eslint-disable react/function-component-definition */

import { useState } from "react";
import Icon from "@mui/material/Icon";
import Tooltip from "@mui/material/Tooltip";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDAvatar from "components/MDAvatar";

import apiClient from "apiClient"; // <-- IMPORT apiClient

export default function data(
  users,
  handleDeleteUser,
  handleOpenResetModal,
  handleOpenLogsModal,
  handleOpenRoleModal,
  fetchUsers // <-- We now need this function to refresh the table
) {
  // This is the simplified User component without the presence dot
  const User = ({ name, email }) => (
    <MDBox display="flex" alignItems="center" lineHeight={1}>
      <MDAvatar name={name} size="sm" />
      <MDBox ml={2} lineHeight={1}>
        <MDTypography display="block" variant="button" fontWeight="medium">
          {name}
        </MDTypography>
        <MDTypography variant="caption">{email || "no-email@example.com"}</MDTypography>
      </MDBox>
    </MDBox>
  );

  const ActionMenu = ({ user }) => {
    const [menu, setMenu] = useState(null);
    const openMenu = (event) => setMenu(event.currentTarget);
    const closeMenu = () => setMenu(null);

    const handleDelete = () => {
      closeMenu();
      handleDeleteUser(user.id, user.username);
    };

    const handleResetPassword = () => {
      closeMenu();
      handleOpenResetModal(user);
    };

    const handleViewLogs = () => {
      closeMenu();
      handleOpenLogsModal(user);
    };

    // --- NEW: Function to handle the status toggle ---
    const handleToggleStatus = async () => {
      closeMenu();
      try {
        await apiClient(`/api/users/${user.id}/status`, { method: "PUT" });
        fetchUsers(); // Refresh the user list to show the change
      } catch (error) {
        console.error("Failed to toggle status", error);
        // You could show a snackbar error here
      }
    };

    return (
      <MDBox>
        <Tooltip title="Edit Role">
          <Icon
            sx={{ cursor: "pointer", mr: 2 }}
            fontSize="small"
            onClick={() => handleOpenRoleModal(user)}
          >
            edit
          </Icon>
        </Tooltip>
        <Icon sx={{ cursor: "pointer" }} fontSize="small" onClick={openMenu}>
          more_vert
        </Icon>
        <Menu anchorEl={menu} open={Boolean(menu)} onClose={closeMenu}>
          <MenuItem onClick={handleResetPassword}>
            <Icon>password</Icon>
            <MDTypography variant="button" sx={{ ml: 1 }}>
              Reset Password
            </MDTypography>
          </MenuItem>
          <MenuItem onClick={handleViewLogs}>
            <Icon>receipt_long</Icon>
            <MDTypography variant="button" sx={{ ml: 1 }}>
              View Logs
            </MDTypography>
          </MenuItem>

          {/* --- NEW: The Activate/Deactivate menu item --- */}
          <MenuItem onClick={handleToggleStatus}>
            <Icon>{user.status === "active" ? "block" : "check_circle"}</Icon>
            <MDTypography variant="button" sx={{ ml: 1 }}>
              {user.status === "active" ? "Deactivate" : "Activate"}
            </MDTypography>
          </MenuItem>

          <MenuItem onClick={handleDelete} sx={{ color: ({ palette: { error } }) => error.main }}>
            <Icon>delete</Icon>
            <MDTypography
              variant="button"
              sx={{ ml: 1, color: ({ palette: { error } }) => error.main }}
            >
              Delete User
            </MDTypography>
          </MenuItem>
        </Menu>
      </MDBox>
    );
  };

  const rows = users.map((user) => ({
    user: <User name={user.username} email={user.email} />,
    role: (
      <MDTypography component="p" variant="caption" color="text" fontWeight="medium">
        {user.role}
      </MDTypography>
    ),
    status: (
      <MDBox ml={-1}>
        <MDBadge
          badgeContent={user.status === "active" ? "Active" : "Inactive"}
          color={user.status === "active" ? "success" : "light"}
          variant="gradient"
          size="sm"
        />
      </MDBox>
    ),
    last_active: (
      <MDTypography component="p" variant="caption" color="text" fontWeight="medium">
        {user.lastLogin ? new Date(user.lastLogin).toLocaleString() : "Never"}
      </MDTypography>
    ),
    action: <ActionMenu user={user} />,
  }));

  return {
    columns: [
      { Header: "user", accessor: "user", width: "35%", align: "left" },
      { Header: "role", accessor: "role", align: "left" },
      { Header: "status", accessor: "status", align: "center" },
      { Header: "last active", accessor: "last_active", align: "center" },
      { Header: "action", accessor: "action", align: "center" },
    ],
    rows,
  };
}
