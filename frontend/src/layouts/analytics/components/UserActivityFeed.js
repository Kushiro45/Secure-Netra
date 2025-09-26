import React from "react";
import PropTypes from "prop-types";
import { Card, Icon } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import TimelineItem from "examples/Timeline/TimelineItem";

// Helper to determine icon and color for different actions
const getActionDetails = (action) => {
  switch (action) {
    case "LOGIN_SUCCESS":
      return { icon: "login", color: "success" };
    case "ADD_USER":
      return { icon: "person_add", color: "info" };
    case "DELETE_USER":
      return { icon: "person_remove", color: "warning" };
    case "Configuration Change":
      return { icon: "edit", color: "dark" };
    default:
      return { icon: "notifications", color: "secondary" };
  }
};

function UserActivityFeed({ activities }) {
  return (
    <Card>
      <MDBox p={2}>
        <MDTypography variant="h6">Recent User & System Activity</MDTypography>
      </MDBox>
      <MDBox p={2}>
        {activities.map((item, index) => {
          const { icon, color } = getActionDetails(item.action);
          const title =
            item.action === "Configuration Change" ? item.details : `User '${item.username}'`;
          const description =
            item.action !== "Configuration Change" ? item.action.replace("_", " ") : "";

          return (
            <TimelineItem
              key={item.id}
              color={color}
              icon={icon}
              title={title}
              dateTime={new Date(item.timestamp).toLocaleString()}
              description={description}
              lastItem={index === activities.length - 1}
            />
          );
        })}
      </MDBox>
    </Card>
  );
}

UserActivityFeed.propTypes = {
  activities: PropTypes.arrayOf(PropTypes.object).isRequired,
};

export default UserActivityFeed;
