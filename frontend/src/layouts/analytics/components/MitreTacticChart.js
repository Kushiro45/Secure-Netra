import React from "react";
import PropTypes from "prop-types";
import Card from "@mui/material/Card";
import HorizontalBarChart from "examples/Charts/BarCharts/HorizontalBarChart";

function MitreTacticChart({ chartData }) {
  return (
    <Card sx={{ height: "100%" }}>
      <HorizontalBarChart
        icon={{ color: "warning", component: "shield" }}
        title="Alerts by MITRE ATT&CK® Tactic"
        description="Common adversary tactics observed"
        chart={chartData}
      />
    </Card>
  );
}

MitreTacticChart.propTypes = {
  chartData: PropTypes.shape({
    labels: PropTypes.arrayOf(PropTypes.string).isRequired,
    datasets: PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string.isRequired,
        data: PropTypes.arrayOf(PropTypes.number).isRequired,
      })
    ).isRequired,
  }).isRequired,
};

export default MitreTacticChart;
