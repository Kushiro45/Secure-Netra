/* eslint-disable react/prop-types */
/* eslint-disable react/function-component-definition */

import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import Icon from "@mui/material/Icon";

export default function data(
  users,
  handleDeleteUser,
  handleOpenResetModal,
  handleOpenLogsModal,
  handleOpenRoleModal
) {
  const User = ({ name, role }) => (
    <MDBox lineHeight={1}>
      <MDTypography display="block" variant="button" fontWeight="medium">
        {name}
      </MDTypography>
      <MDTypography variant="caption">{role}</MDTypography>
    </MDBox>
  );

  const rows = users.map((user) => ({
    user: <User name={user.username} role={user.role} />,
    role: (
      <MDBox ml={-1}>
        <MDBadge
          badgeContent={user.role}
          color={user.role === "Admin" ? "success" : "info"}
          variant="gradient"
          size="sm"
        />
      </MDBox>
    ),
    created: (
      <MDTypography component="p" variant="caption" color="text" fontWeight="medium">
        {new Date(user.createdAt).toLocaleDateString()}
      </MDTypography>
    ),
    action: (
      <MDBox display="flex" alignItems="center" justifyContent="center">
        <MDBox
          onClick={() => handleOpenLogsModal(user)}
          sx={{ cursor: "pointer", mx: 1 }}
          title="View Activity Logs"
        >
          <Icon fontSize="small" color="secondary">
            receipt_long
          </Icon>
        </MDBox>
        <MDBox
          onClick={() => handleOpenRoleModal(user)}
          sx={{ cursor: "pointer", mx: 1 }}
          title="Change Role"
        >
          <Icon fontSize="small" color="dark">
            manage_accounts
          </Icon>
        </MDBox>
        <MDBox
          onClick={() => handleOpenResetModal(user)}
          sx={{ cursor: "pointer", mx: 1 }}
          title="Reset Password"
        >
          <Icon fontSize="small" color="info">
            password
          </Icon>
        </MDBox>
        <MDBox
          onClick={() => handleDeleteUser(user.id, user.username)}
          sx={{ cursor: "pointer", mx: 1 }}
          title="Delete User"
        >
          <Icon fontSize="small" color="error">
            delete
          </Icon>
        </MDBox>
      </MDBox>
    ),
  }));

  return {
    columns: [
      { Header: "user", accessor: "user", width: "45%", align: "left" },
      { Header: "role", accessor: "role", align: "center" },
      { Header: "created", accessor: "created", align: "center" },
      { Header: "action", accessor: "action", align: "center" },
    ],
    rows,
  };
}
