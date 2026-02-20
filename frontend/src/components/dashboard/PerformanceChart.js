import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

const PerformanceChart = ({ sessions = [] }) => {
  // Use last 10 sessions
  const recentSessions = sessions.slice(-10);

  const data = {
    labels: recentSessions.map((_, i) => `Session ${i + 1}`),
    datasets: [
      {
        label: 'Overall Score',
        data: recentSessions.map((s) => s.overallScore || s.score || 0),
        borderColor: 'rgb(59, 130, 246)',
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Confidence',
        data: recentSessions.map((s) => s.confidenceScore || s.confidence || 0),
        borderColor: 'rgb(168, 85, 247)',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        fill: false,
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#9ca3af', font: { size: 12 } },
      },
    },
    scales: {
      x: {
        ticks: { color: '#6b7280' },
        grid: { color: 'rgba(75, 85, 99, 0.3)' },
      },
      y: {
        min: 0,
        max: 100,
        ticks: { color: '#6b7280' },
        grid: { color: 'rgba(75, 85, 99, 0.3)' },
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-white font-semibold mb-4">Performance Trend</h3>
      <div className="h-64">
        {recentSessions.length > 0 ? (
          <Line data={data} options={options} />
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">
            Complete interviews to see your performance trend
          </div>
        )}
      </div>
    </div>
  );
};

export default PerformanceChart;
