import React, { useState } from "react";
import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import { format } from "date-fns";
// --- NEW IMPORTS for the button and dialog ---
import IconButton from "@mui/material/IconButton";
import Icon from "@mui/material/Icon";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import Button from "@mui/material/Button";

// Helper function to determine the color of the status badge
const getStatusColor = (status) => {
  switch (status) {
    case "Open":
      return "error";
    case "Escalated":
      return "warning";
    case "Resolved":
      return "success";
    default:
      return "dark";
  }
};

// --- MODIFIED: Add onIncidentDeleted prop ---
function IncidentHistoryPanel({ incidents, onStatusChange, onIncidentDeleted }) {
  // --- NEW STATE for the confirmation dialog ---
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);

  const openDeleteConfirm = (incident) => {
    setItemToDelete(incident);
    setDeleteConfirmOpen(true);
  };

  const handleConfirmDelete = () => {
    if (itemToDelete) {
      onIncidentDeleted(itemToDelete.id);
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
  };

  if (!incidents || incidents.length === 0) {
    return (
      <Card sx={{ mt: 3 }}>
        <MDBox p={2}>
          <MDTypography variant="h5">Incident History</MDTypography>
          <MDTypography variant="body2" color="text" sx={{ mt: 2 }}>
            No incident reports have been filed for this camera yet.
          </MDTypography>
        </MDBox>
      </Card>
    );
  }

  return (
    <>
      <Card sx={{ mt: 3 }}>
        <MDBox p={2}>
          <MDTypography variant="h5">Incident History</MDTypography>
          <MDBox
            component="ul"
            display="flex"
            flexDirection="column"
            p={0}
            m={0}
            sx={{ listStyle: "none" }}
          >
            {incidents.map((incident) => (
              <MDBox
                component="li"
                key={incident.id}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                py={1.5}
              >
                <MDBox display="flex" flexDirection="column" flexGrow={1} mr={2}>
                  <MDTypography variant="h6" color="dark">
                    {incident.id}
                  </MDTypography>
                  <MDTypography variant="caption" color="text">
                    Reported by {incident.reporter.username} on{" "}
                    {format(new Date(incident.timestamp), "MMM dd, yyyy 'at' HH:mm")}
                  </MDTypography>
                  {incident.notes && (
                    <MDTypography
                      variant="body2"
                      sx={{ mt: 1, whiteSpace: "pre-wrap", wordBreak: "break-word" }}
                    >
                      {/* eslint-disable-next-line react/no-unescaped-entities */}
                      Notes: "{incident.notes}"
                    </MDTypography>
                  )}
                </MDBox>

                {/* --- Wrap controls in a Box for alignment --- */}
                <MDBox display="flex" alignItems="center">
                  <Select
                    value={incident.status}
                    onChange={(e) => onStatusChange(incident.id, e.target.value)}
                    sx={{
                      "& .MuiSelect-select": {
                        color: "white",
                        backgroundColor: (theme) =>
                          theme.palette[getStatusColor(incident.status)].main,
                        borderRadius: "0.5rem",
                        padding: "6px 12px",
                        fontSize: "0.875rem",
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        border: "none",
                      },
                      "& .MuiSvgIcon-root": {
                        color: "white",
                      },
                    }}
                  >
                    <MenuItem value="Open">Open</MenuItem>
                    <MenuItem value="Escalated">Escalated</MenuItem>
                    <MenuItem value="Resolved">Resolved</MenuItem>
                  </Select>

                  {/* --- NEW: The Delete Button --- */}
                  <IconButton
                    size="small"
                    color="error"
                    // This is the key logic: disable if status is NOT "Resolved"
                    disabled={incident.status !== "Resolved"}
                    onClick={() => openDeleteConfirm(incident)}
                    sx={{ ml: 1 }}
                  >
                    <Icon>delete</Icon>
                  </IconButton>
                </MDBox>
              </MDBox>
            ))}
          </MDBox>
        </MDBox>
      </Card>

      {/* --- NEW: Confirmation Dialog --- */}
      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete Incident Report</DialogTitle>
        <DialogContent>
          <MDTypography>
            Are you sure you want to permanently delete report
            {itemToDelete?.id}? This action cannot be undone.
          </MDTypography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleConfirmDelete} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

IncidentHistoryPanel.propTypes = {
  incidents: PropTypes.arrayOf(PropTypes.object).isRequired,
  onStatusChange: PropTypes.func.isRequired,
  onIncidentDeleted: PropTypes.func.isRequired, // --- Add new prop type ---
};

export default IncidentHistoryPanel;
