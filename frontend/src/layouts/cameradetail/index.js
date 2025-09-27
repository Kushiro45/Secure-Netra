import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams } from "react-router-dom";
import Grid from "@mui/material/Grid";
import CircularProgress from "@mui/material/CircularProgress";
import MDBox from "components/MDBox";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import apiClient from "apiClient";
import { useNotification } from "context/NotificationContext";

// Import all the components for the page
import CameraPlayer from "./components/CameraPlayer";
import CameraDetailsPanel from "./components/CameraDetailsPanel";
import RecordingsPanel from "./components/RecordingsPanel";
import FirmwarePanel from "./components/FirmwarePanel";
import IncidentResponsePanel from "./components/IncidentResponsePanel";
import IncidentHistoryPanel from "./components/IncidentHistoryPanel";

function CameraDetail() {
  const { id } = useParams();
  const { showNotification } = useNotification();
  const [camera, setCamera] = useState(null);
  const [recordings, setRecordings] = useState([]);
  const [evidence, setEvidence] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [selectedVideoUrl, setSelectedVideoUrl] = useState(null);
  const [isLive, setIsLive] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [isPlaybackLoading, setIsPlaybackLoading] = useState(false);
  const currentObjectUrl = useRef(null);

  const fetchIncidents = useCallback(async () => {
    try {
      const incidentsResponse = await apiClient(`/api/incidents/camera/${id}`, { method: "GET" });
      setIncidents(incidentsResponse);
    } catch (error) {
      console.error("Failed to fetch incidents:", error);
    }
  }, [id]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [camerasResponse, recordingsResponse, evidenceResponse] = await Promise.all([
          apiClient("/api/cameras", { method: "GET" }),
          apiClient(`/api/cameras/${id}/recordings`, { method: "GET" }),
          apiClient(`/api/cameras/${id}/evidence`, { method: "GET" }),
        ]);

        const currentCamera = camerasResponse.find((cam) => String(cam.id) === String(id));
        if (!currentCamera) throw new Error("Camera not found");

        setCamera(currentCamera);
        setRecordings(recordingsResponse);
        setEvidence(evidenceResponse);

        fetchIncidents();
      } catch (error) {
        console.error("Failed to fetch camera data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      if (currentObjectUrl.current) {
        URL.revokeObjectURL(currentObjectUrl.current);
      }
    };
  }, [id, fetchIncidents]);

  const handleRecordingClick = useCallback(
    async (recordingFile) => {
      if (!camera) return;
      setIsPlaybackLoading(true);
      setSelectedVideoUrl(null);
      setIsLive(false);
      if (currentObjectUrl.current) {
        URL.revokeObjectURL(currentObjectUrl.current);
      }
      try {
        const url = new URL(camera.rtspUrl);
        const actualPath = url.pathname.substring(1);
        const requestUrl = `/recordings/${actualPath}/${recordingFile}`;
        const blob = await apiClient(requestUrl, { method: "GET" }, "blob");
        const objectURL = URL.createObjectURL(blob);
        currentObjectUrl.current = objectURL;
        setSelectedVideoUrl(objectURL);
      } catch (error) {
        console.error("Error fetching recording:", error);
      } finally {
        setIsPlaybackLoading(false);
      }
    },
    [camera]
  );

  const handleLiveClick = useCallback(() => {
    setIsLive(true);
    setSelectedVideoUrl(null);
    if (currentObjectUrl.current) {
      URL.revokeObjectURL(currentObjectUrl.current);
      currentObjectUrl.current = null;
    }
  }, []);

  const handleEvidenceAdded = (newEvidenceItem) => {
    setEvidence((prevEvidence) => [newEvidenceItem, ...prevEvidence]);
  };

  const handleEvidenceDeleted = (filenameToDelete) => {
    setEvidence((prevEvidence) =>
      prevEvidence.filter((item) => item.filename !== filenameToDelete)
    );
  };

  const handleReportCreated = () => {
    fetchIncidents();
  };

  const handleStatusChange = async (reportId, newStatus) => {
    try {
      const updatedReport = await apiClient(`/api/incidents/${reportId}/status`, {
        method: "PUT",
        body: JSON.stringify({ newStatus }),
      });

      setIncidents((prevIncidents) =>
        prevIncidents.map((inc) => (inc.id === reportId ? updatedReport : inc))
      );

      showNotification({
        color: "success",
        icon: "check_circle",
        title: "Status Updated",
        content: `Report ${reportId} is now ${newStatus}.`,
      });
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Update Failed",
        content: String(error.message),
      });
    }
  };

  // --- NEW FUNCTION to handle the deletion ---
  const handleIncidentDeleted = async (reportId) => {
    try {
      // Call the new DELETE endpoint
      await apiClient(`/api/incidents/${reportId}`, { method: "DELETE" });

      // Update the UI instantly by filtering out the deleted report
      setIncidents((prevIncidents) => prevIncidents.filter((inc) => inc.id !== reportId));

      showNotification({
        color: "success",
        icon: "delete_forever",
        title: "Report Deleted",
        content: `Incident report ${reportId} was successfully deleted.`,
      });
    } catch (error) {
      showNotification({
        color: "error",
        icon: "error",
        title: "Deletion Failed",
        content: String(error.message),
      });
    }
  };

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={3} pb={3}>
        {isLoading ? (
          <MDBox mt={8} display="flex" justifyContent="center">
            <CircularProgress color="info" />
          </MDBox>
        ) : (
          <Grid container spacing={3}>
            <Grid item xs={12} md={8}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <CameraPlayer
                    camera={camera}
                    isLive={isLive}
                    selectedVideoUrl={selectedVideoUrl}
                    isPlaybackLoading={isPlaybackLoading}
                  />
                </Grid>
                <Grid item xs={12}>
                  <IncidentResponsePanel
                    camera={camera}
                    evidence={evidence}
                    onEvidenceAdded={handleEvidenceAdded}
                    onEvidenceDeleted={handleEvidenceDeleted}
                    onReportCreated={handleReportCreated}
                  />
                </Grid>
                <Grid item xs={12}>
                  {/* --- Pass the new delete handler to the component --- */}
                  <IncidentHistoryPanel
                    incidents={incidents}
                    onStatusChange={handleStatusChange}
                    onIncidentDeleted={handleIncidentDeleted}
                  />
                </Grid>
              </Grid>
            </Grid>
            <Grid item xs={12} md={4}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <CameraDetailsPanel camera={camera} />
                </Grid>
                <Grid item xs={12}>
                  <FirmwarePanel />
                </Grid>
                <Grid item xs={12}>
                  <RecordingsPanel
                    recordings={recordings}
                    isLive={isLive}
                    onLiveClick={handleLiveClick}
                    onRecordingClick={handleRecordingClick}
                  />
                </Grid>
              </Grid>
            </Grid>
          </Grid>
        )}
      </MDBox>
      <Footer />
    </DashboardLayout>
  );
}

export default CameraDetail;
