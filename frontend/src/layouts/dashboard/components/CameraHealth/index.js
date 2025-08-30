// frontend/src/layouts/dashboard/components/CameraHealth/index.js

import { useState, useEffect } from "react";

// @mui material components
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDBadge from "components/MDBadge";
import MDProgress from "components/MDProgress";

function CameraHealth() {
  const [cameras, setCameras] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchCameraStatus = async () => {
    try {
      const token = localStorage.getItem("authToken");
      const response = await fetch("http://localhost:5000/api/cameras/status", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch camera status");
      }

      const data = await response.json();
      setCameras(data);
    } catch (error) {
      console.error("Error fetching camera status:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCameraStatus();
    const intervalId = setInterval(fetchCameraStatus, 10000);
    return () => clearInterval(intervalId);
  }, []);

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
              &nbsp;updating every 10 seconds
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
                {/* --- THIS IS THE CHANGE --- */}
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
                  {/* --- THIS IS THE CHANGE --- */}
                  <TableCell>
                    <MDTypography variant="caption" color="text">
                      {cam.status === "online" ? cam.uptime : "N/A"}
                    </MDTypography>
                  </TableCell>
                  <TableCell align="right">
                    <MDTypography variant="caption" color="text">
                      {`${cam.responseTime} ms`}
                    </MDTypography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </MDBox>
    </Card>
  );
}

export default CameraHealth;
