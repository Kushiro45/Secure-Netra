import React from "react";
import PropTypes from "prop-types";
import { Card, Icon, Tooltip } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import DataTable from "examples/Tables/DataTable";

function TopAttackersTable({ data, onIpClick }) {
  const tableData = {
    columns: [
      { Header: "attacker ip", accessor: "ip", width: "35%" },
      { Header: "country", accessor: "country", align: "center" },
      { Header: "events", accessor: "events", align: "center" },
      { Header: "action", accessor: "action", align: "center" },
    ],
    rows: data.map((attacker) => ({
      ip: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {attacker.ip}
        </MDTypography>
      ),
      country: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {attacker.country || "Unknown"}
        </MDTypography>
      ),
      events: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          {attacker.count}
        </MDTypography>
      ),
      action: (
        <Tooltip title="View Attack Timeline" placement="top">
          <MDButton variant="text" color="info" size="small" onClick={() => onIpClick(attacker.ip)}>
            <Icon>timeline</Icon>
          </MDButton>
        </Tooltip>
      ),
    })),
  };

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDTypography variant="h6">Top Threat Actors by IP</MDTypography>
      </MDBox>
      <MDBox>
        <DataTable
          table={tableData}
          showTotalEntries={false}
          isSorted={false}
          noEndBorder
          entriesPerPage={false}
        />
      </MDBox>
    </Card>
  );
}

TopAttackersTable.propTypes = {
  data: PropTypes.arrayOf(PropTypes.object).isRequired,
  onIpClick: PropTypes.func.isRequired,
};

export default TopAttackersTable;
