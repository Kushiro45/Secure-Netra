import React from "react";
import PropTypes from "prop-types";
import { Card } from "@mui/material";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import DefaultDoughnutChart from "examples/Charts/DoughnutCharts/DefaultDoughnutChart";

function TopAlertTypesChart({ chartData }) {
  // Check if there is actually data to display.
  const hasData = chartData.labels && chartData.labels.length > 0;

  return (
    <Card sx={{ height: "100%" }}>
      {hasData ? (
        // If there is data, render the chart.
        <DefaultDoughnutChart
          icon={{ color: "error", component: "warning" }}
          title="Top Alert Types"
          description="Most frequent security event types observed."
          chart={chartData}
        />
      ) : (
        // If there is no data, display a helpful message.
        <MDBox p={2}>
          <MDTypography variant="h6">Top Alert Types</MDTypography>
          {/* THIS IS THE CORRECTED FORMATTING */}
          <MDBox
            display="flex"
            justifyContent="center"
            alignItems="center"
            height="100%"
            minHeight="150px"
          >
            <MDTypography variant="body2" color="text">
              No alert type data available.
            </MDTypography>
          </MDBox>
        </MDBox>
      )}
    </Card>
  );
}

TopAlertTypesChart.propTypes = {
  chartData: PropTypes.shape({
    labels: PropTypes.arrayOf(PropTypes.string).isRequired,
    datasets: PropTypes.shape({
      label: PropTypes.string,
      backgroundColors: PropTypes.arrayOf(PropTypes.string),
      data: PropTypes.arrayOf(PropTypes.number),
    }).isRequired,
  }).isRequired,
};

export default TopAlertTypesChart;
