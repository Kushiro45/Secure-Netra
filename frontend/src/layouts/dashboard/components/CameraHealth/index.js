// frontend/src/layouts/dashboard/components/CameraHealth/index.js (Complete File)

import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import apiClient from "apiClient";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDProgress from "components/MDProgress";

// --- NEW: Import the Sparkline component ---
import Sparkline from "layouts/dashboard/components/Sparkline";

function CameraHealth({ onHealthUpdate }) {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCameraStatus = async () => {
      try {
        const data = await apiClient("/api/cameras/status");
        setCameras(data);

        if (onHealthUpdate) {
          const onlineCount = data.filter((cam) => cam.status === "online").length;
          onHealthUpdate(onlineCount);
        }
      } catch (error) {
        console.error("Error fetching camera status:", error);
        if (onHealthUpdate) {
          onHealthUpdate(0);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCameraStatus();
    const intervalId = setInterval(fetchCameraStatus, 5000);
    return () => clearInterval(intervalId);
  }, [onHealthUpdate]);

  return (
    <Card>
      <MDBox display="flex" justifyContent="space-between" alignItems="center" p={3}>
        <MDBox>
          <MDTypography variant="h6" gutterBottom>
            Camera Health & Status
          </MDTypography>
          <MDBox display="flex" alignItems="center" lineHeight={0}>
            <Icon
              sx={{ fontWeight: "bold", color: ({ palette: { info } }) => info.main, mt: -0.5 }}
            >
              update
            </Icon>
            <MDTypography variant="button" fontWeight="light" color="text">
              &nbsp;updating every 5 seconds
            </MDTypography>
          </MDBox>
        </MDBox>
      </MDBox>
      <MDBox>
        {loading ? (
          <MDBox p={2}>
            <MDTypography variant="body2" color="text">
              Loading camera data...
            </MDTypography>
            <MDProgress variant="gradient" color="info" value={100} />
          </MDBox>
        ) : (
          <Table>
            <TableHead sx={{ display: "table-header-group" }}>
              <TableRow>
                <TableCell>Name</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Resolution & FPS</TableCell>
                <TableCell>Uptime</TableCell>
                <TableCell align="right">Ping</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {cameras.map((cam) => (
                <TableRow key={cam.id}>
                  <TableCell>
                    <MDTypography variant="button" fontWeight="medium">
                      {cam.name}
                    </MDTypography>
                  </TableCell>
                  <TableCell>
                    <MDBadge
                      badgeContent={cam.status}
                      color={cam.status === "online" ? "success" : "error"}
                      variant="gradient"
                      size="sm"
                    />
                  </TableCell>
                  <TableCell>
                    <MDTypography variant="caption" color="text">
                      {cam.status === "online" ? `${cam.resolution} @ ${cam.fps}fps` : "N/A"}
                    </MDTypography>
                  </TableCell>
                  <TableCell>
                    <MDTypography variant="caption" color="text">
                      {cam.uptime || "N/A"}
                    </MDTypography>
                  </TableCell>
                  {/* --- MODIFIED: Ping Cell now includes the Sparkline --- */}
                  <TableCell align="right">
                    <MDBox display="flex" alignItems="center" justifyContent="flex-end">
                      <MDTypography variant="caption" color="text" sx={{ width: "60px" }}>
                        {cam.responseTime ? `${cam.responseTime} ms` : "N/A"}
                      </MDTypography>
                      <MDBox sx={{ height: "25px", width: "80px", ml: 1 }}>
                        {cam.pingHistory && cam.pingHistory.length > 1 ? (
                          <Sparkline data={cam.pingHistory} />
                        ) : null}
                      </MDBox>
                    </MDBox>
                  </TableCell>
                  {/* --- END OF MODIFICATION --- */}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </MDBox>
    </Card>
  );
}

CameraHealth.propTypes = {
  onHealthUpdate: PropTypes.func,
};

export default CameraHealth;
