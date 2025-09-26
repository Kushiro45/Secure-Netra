// This file provides the data for the doughnut chart.
export default {
  labels: ["Critical", "High", "Medium", "Low"],
  datasets: {
    label: "Alerts",
    backgroundColors: ["error", "warning", "info", "secondary"],
    data: [15, 25, 40, 80], // Mock data for alert counts by severity
  },
};
