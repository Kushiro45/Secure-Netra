/* eslint-disable react/prop-types */
/* eslint-disable react/function-component-definition */

// @mui material components
import Icon from "@mui/material/Icon";
import Tooltip from "@mui/material/Tooltip";
import IconButton from "@mui/material/IconButton";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";

// The function signature is updated to accept the new timeout handler
export default function data(
  blockedIPs,
  handleUnblockIP,
  handleOpenInfoModal,
  handleOpenTimeoutModal
) {
  const rows = blockedIPs.map((entry) => ({
    // ip_address column is unchanged
    ip_address: (
      <MDBox
        onClick={() => handleOpenInfoModal(entry.ip)}
        sx={{ "&:hover": { textDecoration: "underline" }, cursor: "pointer" }}
      >
        <MDTypography display="block" variant="button" fontWeight="medium" color="info">
          {entry.ip}
        </MDTypography>
      </MDBox>
    ),

    // reason column is unchanged
    reason: (
      <MDTypography variant="caption" color="text" fontWeight="medium">
        {entry.reason}
      </MDTypography>
    ),

    // date_blocked column is UPDATED to show expiration status
    date_blocked: (
      <MDBox display="flex" flexDirection="column">
        <MDTypography variant="caption" color="text" fontWeight="regular">
          {new Date(entry.timestamp).toLocaleString()}
        </MDTypography>
        {entry.expiresAt ? (
          <MDTypography variant="caption" color="warning.main" fontWeight="medium">
            Expires: {new Date(entry.expiresAt).toLocaleString()}
          </MDTypography>
        ) : (
          <MDBadge
            badgeContent="Permanent"
            color="secondary"
            variant="gradient"
            size="xs"
            container
          />
        )}
      </MDBox>
    ),

    // action column is COMPLETELY REPLACED with new icon buttons
    action: (
      <MDBox display="flex" alignItems="center" justifyContent="center">
        <Tooltip title="Set Timeout" placement="top">
          <IconButton onClick={() => handleOpenTimeoutModal(entry.ip)} size="small" color="info">
            <Icon>timer</Icon>
          </IconButton>
        </Tooltip>
        <Tooltip title="Unblock IP" placement="top">
          <IconButton onClick={() => handleUnblockIP(entry.ip)} size="small" sx={{ ml: 1 }}>
            <Icon color="success">verified_user</Icon>
          </IconButton>
        </Tooltip>
      </MDBox>
    ),
  }));

  return {
    columns: [
      { Header: "ip address", accessor: "ip_address", width: "35%", align: "left" },
      { Header: "reason", accessor: "reason", width: "40%", align: "left" },
      { Header: "date blocked", accessor: "date_blocked", align: "center" },
      { Header: "action", accessor: "action", align: "center" },
    ],
    rows,
  };
}
