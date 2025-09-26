import MDTypography from "components/MDTypography";

// This file provides the columns and rows for the DataTable component.
export default {
  columns: [
    { Header: "attacker ip", accessor: "attacker_ip", width: "30%", align: "left" },
    { Header: "event count", accessor: "event_count", align: "center" },
    { Header: "threat level", accessor: "threat_level", align: "center" },
    { Header: "last seen", accessor: "last_seen", align: "center" },
  ],

  rows: [
    // This will be populated by our API later
    {
      attacker_ip: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          198.51.100.12
        </MDTypography>
      ),
      event_count: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          1,204
        </MDTypography>
      ),
      threat_level: (
        <MDTypography variant="caption" color="error" fontWeight="medium">
          Critical
        </MDTypography>
      ),
      last_seen: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          2 hours ago
        </MDTypography>
      ),
    },
    {
      attacker_ip: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          203.0.113.55
        </MDTypography>
      ),
      event_count: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          980
        </MDTypography>
      ),
      threat_level: (
        <MDTypography variant="caption" color="warning" fontWeight="medium">
          High
        </MDTypography>
      ),
      last_seen: (
        <MDTypography variant="caption" color="text" fontWeight="medium">
          1 day ago
        </MDTypography>
      ),
    },
  ],
};
