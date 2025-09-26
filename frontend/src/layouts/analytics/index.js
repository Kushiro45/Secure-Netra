// React and MUI components
import React, { useEffect, useState, useMemo } from "react";
import { Grid, CircularProgress } from "@mui/material";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import ReportsLineChart from "examples/Charts/LineCharts/ReportsLineChart";

// Our custom components for this page
import GeoThreatMap from "layouts/analytics/components/GeoThreatMap";
import MitreTacticChart from "layouts/analytics/components/MitreTacticChart";
import TopAlertTypesChart from "layouts/analytics/components/TopAlertTypesChart";
import CameraHealthSummary from "layouts/analytics/components/CameraHealthSummary";
import TopAttackersTable from "layouts/analytics/components/TopAttackersTable";
import AttackChainModal from "layouts/analytics/components/AttackChainModal";

// The ONLY backend-related import should be the API Client
import apiClient from "apiClient";

function Analytics() {
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState(null);

  // State for the Attack Chain Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedIp, setSelectedIp] = useState(null);
  const [chainData, setChainData] = useState([]);
  const [chainLoading, setChainLoading] = useState(false);

  useEffect(() => {
    const fetchAnalyticsData = async () => {
      try {
        setLoading(true);
        const data = await apiClient("/api/analytics/dashboard");
        setAnalyticsData(data);
      } catch (error) {
        console.error("Failed to fetch analytics data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalyticsData();
  }, []);

  // Handler to open the modal and fetch timeline data
  const handleIpClick = async (ip) => {
    setSelectedIp(ip);
    setModalOpen(true);
    setChainLoading(true);
    try {
      const data = await apiClient(`/api/analytics/attack-chain/${ip}`);
      setChainData(data);
    } catch (error) {
      console.error("Failed to fetch attack chain:", error);
    } finally {
      setChainLoading(false);
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedIp(null);
    setChainData([]);
  };

  // Memoize chart data to prevent re-rendering
  const mitreChartData = useMemo(() => {
    if (!analyticsData?.mitreTactics) return { labels: [], datasets: [] };
    return {
      labels: Object.keys(analyticsData.mitreTactics),
      datasets: [
        {
          label: "Alerts",
          data: Object.values(analyticsData.mitreTactics),
          color: "warning",
        },
      ],
    };
  }, [analyticsData]);

  const lineChartData = useMemo(() => {
    if (!analyticsData?.alertsOverTime) return { labels: [], datasets: {} };
    return {
      labels: analyticsData.alertsOverTime.labels,
      datasets: { label: "Alerts", data: analyticsData.alertsOverTime.data },
    };
  }, [analyticsData]);

  const topAlertTypesChartData = useMemo(() => {
    if (!analyticsData?.topAlertTypes) return { labels: [], datasets: {} };
    return {
      labels: Object.keys(analyticsData.topAlertTypes),
      datasets: {
        label: "Alerts",
        backgroundColors: ["primary", "success", "warning", "error", "dark"],
        data: Object.values(analyticsData.topAlertTypes),
      },
    };
  }, [analyticsData]);

  if (loading) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox display="flex" justifyContent="center" alignItems="center" minHeight="80vh">
          <CircularProgress color="info" />
        </MDBox>
        <Footer />
      </DashboardLayout>
    );
  }

  if (!analyticsData) {
    return (
      <DashboardLayout>
        <DashboardNavbar />
        <MDBox p={3}>
          <MDTypography>Failed to load analytics data. Please try again later.</MDTypography>
        </MDBox>
        <Footer />
      </DashboardLayout>
    );
  }

  const { stats, geoData, cameraHealth, topAttackers } = analyticsData;

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox py={3}>
        {/* Row 1: KPI Statistics Cards */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} sm={6} lg={3}>
            <ComplexStatisticsCard
              color="info"
              icon="notifications"
              title="Total Alerts (24h)"
              count={stats.totalAlerts24h}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ComplexStatisticsCard
              color="error"
              icon="dangerous"
              title="Critical Alerts (24h)"
              count={stats.criticalAlerts24h}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ComplexStatisticsCard
              color="warning"
              icon="warning"
              title="High Alerts (24h)"
              count={stats.highAlerts24h}
            />
          </Grid>
          <Grid item xs={12} sm={6} lg={3}>
            <ComplexStatisticsCard
              color="secondary"
              icon="videocam_off"
              title="Cameras Offline"
              count={stats.camerasOffline}
            />
          </Grid>
        </Grid>

        {/* Row 2: Global Threat Intelligence */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} lg={7}>
            <GeoThreatMap data={geoData} />
          </Grid>
          <Grid item xs={12} lg={5}>
            <Grid container spacing={3} direction="column">
              <Grid item xs={12}>
                <MitreTacticChart chartData={mitreChartData} />
              </Grid>
              <Grid item xs={12}>
                <TopAlertTypesChart chartData={topAlertTypesChartData} />
              </Grid>
            </Grid>
          </Grid>
        </Grid>

        {/* Row 3: System Trends & Status */}
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} lg={7}>
            <ReportsLineChart
              color="success"
              title="Alerts Over Time"
              description="Security alerts recorded in the last 7 days."
              date="live data"
              chart={lineChartData}
            />
          </Grid>
          <Grid item xs={12} lg={5}>
            <CameraHealthSummary healthData={cameraHealth} />
          </Grid>
        </Grid>

        {/* Row 4: Actionable Intelligence */}
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <TopAttackersTable data={topAttackers || []} onIpClick={handleIpClick} />
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      {/* The Modal for the Attack Chain */}
      <AttackChainModal
        open={modalOpen}
        onClose={handleCloseModal}
        ip={selectedIp}
        chainData={chainData}
        loading={chainLoading}
      />
    </DashboardLayout>
  );
}

export default Analytics;
