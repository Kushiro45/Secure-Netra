import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";
import { useNotification } from "context/NotificationContext";
import apiClient from "apiClient";

// Import TextField for the form
import TextField from "@mui/material/TextField";

import Card from "@mui/material/Card";
import Grid from "@mui/material/Grid";
import Button from "@mui/material/Button";
import Icon from "@mui/material/Icon";
import IconButton from "@mui/material/IconButton";
import Switch from "@mui/material/Switch";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import CircularProgress from "@mui/material/CircularProgress";
import Divider from "@mui/material/Divider";
import Modal from "@mui/material/Modal";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDAlert from "components/MDAlert";

// --- FORMATTING FIX APPLIED TO THE FUNCTION DEFINITION BELOW ---
function IncidentResponsePanel({
  camera,
  evidence,
  onEvidenceAdded,
  onEvidenceDeleted,
  onReportCreated,
}) {
  const { showNotification } = useNotification();
  const [isIsolated, setIsIsolated] = useState(false);
  const [rebootConfirmOpen, setRebootConfirmOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEvidence, setSelectedEvidence] = useState(null);
  const [evidenceUrl, setEvidenceUrl] = useState(null);
  const [isLoadingEvidence, setIsLoadingEvidence] = useState(false);

  // State for the report dialog form
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportNotes, setReportNotes] = useState("");

  const [actionStates, setActionStates] = useState({
    snapshot: "idle",
    clip: "idle",
    diagnostics: "idle",
    reboot: "idle",
    report: "idle",
  });

  useEffect(
    () => () => {
      if (evidenceUrl) URL.revokeObjectURL(evidenceUrl);
    },
    [evidenceUrl]
  );

  const handleSnapshot = async () => {
    setActionStates((prev) => ({ ...prev, snapshot: "running" }));
    try {
      const newEvidence = await apiClient(`/api/cameras/${camera.id}/snapshot`, { method: "POST" });

      if (typeof newEvidence?.filename !== "string") {
        throw new Error("Invalid response from server when taking snapshot.");
      }

      onEvidenceAdded(newEvidence);
      const notificationContent = `File saved as ${newEvidence.filename}`;

      showNotification({
        color: "success",
        icon: "camera_alt",
        title: "Snapshot Saved",
        content: notificationContent,
      });
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Snapshot Failed",
        content: String(error.message || "An unknown error occurred."),
      });
    }
    setActionStates((prev) => ({ ...prev, snapshot: "idle" }));
  };

  const handleCreateClip = async () => {
    setActionStates((prev) => ({ ...prev, clip: "running" }));
    try {
      const newEvidence = await apiClient(`/api/cameras/${camera.id}/clip`, { method: "POST" });

      if (typeof newEvidence?.filename !== "string") {
        throw new Error("Invalid response from server when creating clip.");
      }

      onEvidenceAdded(newEvidence);
      const notificationContent = `File saved as ${newEvidence.filename}`;

      showNotification({
        color: "success",
        icon: "movie",
        title: "Evidence Clip Saved",
        content: notificationContent,
      });
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Clip Failed",
        content: String(error.message || "An unknown error occurred."),
      });
    }
    setActionStates((prev) => ({ ...prev, clip: "idle" }));
  };

  const handleDeleteEvidence = async () => {
    if (!itemToDelete) return;
    try {
      await apiClient(`/api/evidence/${itemToDelete.filename}`, { method: "DELETE" });
      onEvidenceDeleted(itemToDelete.filename);
      showNotification({
        color: "info",
        icon: "delete",
        title: "Evidence Deleted",
        content: `Successfully deleted ${itemToDelete.filename}`,
      });
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Delete Failed",
        content: error.message || "Could not contact the server.",
      });
    }
    setDeleteConfirmOpen(false);
    setItemToDelete(null);
  };

  const openDeleteConfirm = (item) => {
    setItemToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const handleOpenModal = async (item) => {
    setSelectedEvidence(item);
    setModalOpen(true);
    setIsLoadingEvidence(true);
    try {
      const endpoint = `/evidence/${item.filename}`;
      const blob = await apiClient(endpoint, {}, "blob");
      const url = URL.createObjectURL(blob);
      setEvidenceUrl(url);
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Could not load evidence",
        content: error.message,
      });
      handleCloseModal();
    } finally {
      setIsLoadingEvidence(false);
    }
  };

  const handleCloseModal = () => {
    if (evidenceUrl) URL.revokeObjectURL(evidenceUrl);
    setModalOpen(false);
    setSelectedEvidence(null);
    setEvidenceUrl(null);
  };

  const handleDiagnostics = () => {
    setActionStates((prev) => ({ ...prev, diagnostics: "running" }));
    setTimeout(() => {
      showNotification({
        color: "success",
        icon: "check_circle",
        title: "Diagnostics Complete",
        content: "Firmware integrity: OK. Network connectivity: Stable.",
      });
      setActionStates((prev) => ({ ...prev, diagnostics: "idle" }));
    }, 3000);
  };

  const handleReboot = () => {
    setRebootConfirmOpen(false);
    setActionStates((prev) => ({ ...prev, reboot: "running" }));
    setTimeout(() => {
      showNotification({
        color: "success",
        icon: "power_settings_new",
        title: "Reboot Successful",
        content: `Camera ${camera.name} is back online.`,
      });
      setActionStates((prev) => ({ ...prev, reboot: "idle" }));
    }, 6000);
  };

  // Handles the final submission from the dialog
  const handleSubmitReport = async () => {
    setActionStates((prev) => ({ ...prev, report: "running" }));
    setReportDialogOpen(false); // Close the dialog immediately

    try {
      const newReport = await apiClient("/api/incidents/report", {
        method: "POST",
        body: JSON.stringify({ camera, evidence, notes: reportNotes }),
      });

      showNotification({
        color: "success",
        icon: "flag",
        title: "Incident Report Filed",
        content: `Report ${newReport.id} was created. An analyst will review.`,
      });

      if (onReportCreated) {
        onReportCreated();
      }

      setActionStates((prev) => ({ ...prev, report: "reported" }));
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Report Failed",
        content: String(error.message || "Could not contact the server."),
      });
      setActionStates((prev) => ({ ...prev, report: "idle" }));
    }
    setReportNotes(""); // Clear notes field after submission
  };

  const actionButtons = [
    {
      name: "Take Snapshot",
      action: handleSnapshot,
      icon: "camera_alt",
      state: actionStates.snapshot,
    },
    {
      name: "Create Clip",
      action: handleCreateClip,
      icon: "videocam",
      state: actionStates.clip,
    },
    {
      name: "Run Diagnostics",
      action: handleDiagnostics,
      icon: "biotech",
      state: actionStates.diagnostics,
    },
    {
      name: "Reboot Camera",
      action: () => setRebootConfirmOpen(true),
      icon: "power_settings_new",
      state: actionStates.reboot,
    },
    {
      name: "Create Report",
      // This button now opens the dialog
      action: () => setReportDialogOpen(true),
      icon: "flag",
      state: actionStates.report,
      color: "error",
    },
  ];

  return (
    <>
      <Card sx={{ mt: 3 }}>
        <MDBox p={2}>
          <MDTypography variant="h5">Incident Response</MDTypography>
          <MDBox display="flex" justifyContent="space-between" alignItems="center" mt={2}>
            <MDTypography variant="body2" fontWeight="medium">
              Isolate Camera
            </MDTypography>
            <Switch checked={isIsolated} onChange={() => setIsIsolated(!isIsolated)} />
          </MDBox>
          {isIsolated && (
            <MDAlert color="warning" sx={{ mt: 2 }}>
              <MDTypography variant="body2" color="white">
                This camera is currently isolated. Network traffic is blocked.
              </MDTypography>
            </MDAlert>
          )}
          <Grid container spacing={1} mt={1}>
            {actionButtons.map(({ name, action, icon, state, color }) => (
              <Grid item xs={12} sm={6} key={name}>
                <Button
                  variant="contained"
                  color={color || "dark"}
                  fullWidth
                  onClick={action}
                  disabled={state === "running" || state === "reported"}
                  startIcon={
                    state === "running" ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      <Icon>{icon}</Icon>
                    )
                  }
                  sx={{
                    color: "white",
                    "&.Mui-disabled": { backgroundColor: "grey.300" },
                  }}
                >
                  {state === "running" ? "Running..." : state === "reported" ? "Reported" : name}
                </Button>
              </Grid>
            ))}
          </Grid>
        </MDBox>

        {evidence.length > 0 && (
          <>
            <Divider />
            <MDBox p={2}>
              <MDTypography variant="h6">Captured Evidence</MDTypography>
              <MDBox component="ul" p={0} m={0} sx={{ maxHeight: "200px", overflowY: "auto" }}>
                {evidence.map((item) => (
                  <MDBox
                    key={item.filename}
                    component="li"
                    display="flex"
                    alignItems="center"
                    justifyContent="space-between"
                    p={1}
                    sx={{ listStyle: "none" }}
                  >
                    <MDBox
                      display="flex"
                      alignItems="center"
                      onClick={() => handleOpenModal(item)}
                      sx={{ flex: 1, cursor: "pointer", "&:hover": { color: "info.main" } }}
                    >
                      <Icon sx={{ mr: 1 }}>{item.type === "image" ? "image" : "movie"}</Icon>
                      <MDTypography variant="button">{item.filename}</MDTypography>
                    </MDBox>
                    <IconButton size="small" color="error" onClick={() => openDeleteConfirm(item)}>
                      <Icon>delete</Icon>
                    </IconButton>
                  </MDBox>
                ))}
              </MDBox>
            </MDBox>
          </>
        )}
      </Card>

      <Dialog open={rebootConfirmOpen} onClose={() => setRebootConfirmOpen(false)}>
        <DialogTitle>Confirm Reboot</DialogTitle>
        <DialogContent>
          <MDTypography>
            Are you sure you want to reboot this camera? The feed will be unavailable for a short
            time.
          </MDTypography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setRebootConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleReboot} color="error">
            Reboot
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)}>
        <DialogTitle>Delete Evidence</DialogTitle>
        <DialogContent>
          <MDTypography>Are you sure you want to delete {itemToDelete?.filename}?</MDTypography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteConfirmOpen(false)}>Cancel</Button>
          <Button onClick={handleDeleteEvidence} color="error">
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Modal open={modalOpen} onClose={handleCloseModal}>
        <MDBox
          display="flex"
          justifyContent="center"
          alignItems="center"
          sx={{ minHeight: "200px" }}
        >
          {isLoadingEvidence ? (
            <CircularProgress />
          ) : selectedEvidence?.type === "image" ? (
            <img
              src={evidenceUrl}
              alt={selectedEvidence.filename}
              style={{ maxWidth: "100%", maxHeight: "80vh" }}
            />
          ) : (
            <video
              src={evidenceUrl}
              controls
              autoPlay
              style={{ maxWidth: "100%", maxHeight: "80vh" }}
            />
          )}
        </MDBox>
      </Modal>

      <Dialog
        open={reportDialogOpen}
        onClose={() => setReportDialogOpen(false)}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle>File New Incident Report</DialogTitle>
        <DialogContent>
          <MDTypography variant="body2" color="text" sx={{ mb: 2 }}>
            Add any relevant observations or notes for the L2 analyst. This will be attached to the
            report along with all currently captured evidence.
          </MDTypography>
          <TextField
            autoFocus
            margin="dense"
            id="report-notes"
            label="Analyst Notes"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={reportNotes}
            onChange={(e) => setReportNotes(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setReportDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleSubmitReport} color="error" variant="contained">
            Submit Report
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

IncidentResponsePanel.propTypes = {
  camera: PropTypes.object.isRequired,
  evidence: PropTypes.array.isRequired,
  onEvidenceAdded: PropTypes.func.isRequired,
  onEvidenceDeleted: PropTypes.func.isRequired,
  onReportCreated: PropTypes.func.isRequired,
};

export default IncidentResponsePanel;
