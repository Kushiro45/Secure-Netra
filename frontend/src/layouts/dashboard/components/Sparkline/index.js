// frontend/src/layouts/dashboard/components/Sparkline/index.js (Complete File)

import PropTypes from "prop-types";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement } from "chart.js";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement);

function Sparkline({ data, color }) {
  const chartData = {
    labels: data.map((_, index) => index), // Create dummy labels
    datasets: [
      {
        label: "Ping",
        data,
        borderColor: color,
        borderWidth: 2,
        pointRadius: 0, // No dots on the data points
        tension: 0.4, // Smooths the line
        fill: false,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false, // No legend
      },
      tooltip: {
        enabled: false, // No tooltips on hover
      },
    },
    scales: {
      x: {
        display: false, // No x-axis
      },
      y: {
        display: false, // No y-axis
      },
    },
    animation: {
      duration: 250, // A subtle animation
    },
  };

  return <Line data={chartData} options={options} />;
}

Sparkline.defaultProps = {
  color: "#1A73E8", // Default to info color
};

Sparkline.propTypes = {
  data: PropTypes.arrayOf(PropTypes.number).isRequired,
  color: PropTypes.string,
};

export default Sparkline;
