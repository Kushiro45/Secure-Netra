/* eslint-disable react/prop-types */
/* eslint-disable react/function-component-definition */

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import Icon from "@mui/material/Icon";

// We now pass a third function, handleOpenInfoModal
export default function data(blockedIPs, handleUnblockIP, handleOpenInfoModal) {
  const rows = blockedIPs.map((entry) => ({
    ip_address: (
      // MODIFIED: This is now a clickable box that calls the new function
      <MDBox
        onClick={() => handleOpenInfoModal(entry.ip)}
        sx={{ "&:hover": { textDecoration: "underline" }, cursor: "pointer" }}
      >
        <MDTypography display="block" variant="button" fontWeight="medium" color="info">
          {entry.ip}
        </MDTypography>
      </MDBox>
    ),
    reason: (
      <MDTypography variant="caption" color="text" fontWeight="medium">
        {entry.reason}
      </MDTypography>
    ),
    date_blocked: (
      <MDTypography variant="caption" color="text" fontWeight="medium">
        {new Date(entry.timestamp).toLocaleString()}
      </MDTypography>
    ),
    action: (
      <MDBox
        display="flex"
        alignItems="center"
        sx={{ cursor: "pointer" }}
        onClick={() => handleUnblockIP(entry.ip)}
      >
        <Icon fontSize="small" color="success">
          verified_user
        </Icon>
        <MDTypography variant="caption" color="success" fontWeight="medium" ml={0.5}>
          Unblock
        </MDTypography>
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
