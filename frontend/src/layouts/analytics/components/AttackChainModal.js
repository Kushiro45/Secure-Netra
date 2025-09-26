import React from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Icon,
  CircularProgress,
} from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import TimelineItem from "examples/Timeline/TimelineItem";
import MDBadge from "components/MDBadge";

const getBadgeColor = (level) => {
  const threat = level?.toLowerCase();
  switch (threat) {
    case "critical":
      return "error";
    case "high":
      return "warning";
    case "medium":
      return "info";
    default:
      return "success";
  }
};

function AttackChainModal({ open, onClose, ip, chainData, loading }) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        Attack Timeline for: {ip}
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: "absolute", right: 8, top: 8 }}
        >
          <Icon>close</Icon>
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        {loading ? (
          <MDBox display="flex" justifyContent="center" py={5}>
            <CircularProgress color="info" />
          </MDBox>
        ) : (
          <MDBox p={2}>
            {chainData.map((item, index) => (
              <TimelineItem
                key={item.id}
                color={getBadgeColor(item.threatLevel)}
                icon="shield"
                title={item.type}
                dateTime={new Date(item.timestamp).toLocaleString()}
                description={
                  typeof item.details === "string" ? item.details : JSON.stringify(item.details)
                }
                badges={
                  <MDBadge
                    badgeContent={item.threatLevel}
                    color={getBadgeColor(item.threatLevel)}
                    variant="gradient"
                    size="sm"
                  />
                }
                lastItem={index === chainData.length - 1}
              />
            ))}
          </MDBox>
        )}
      </DialogContent>
    </Dialog>
  );
}

AttackChainModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  ip: PropTypes.string,
  chainData: PropTypes.arrayOf(PropTypes.object).isRequired,
  loading: PropTypes.bool.isRequired,
};

export default AttackChainModal;
