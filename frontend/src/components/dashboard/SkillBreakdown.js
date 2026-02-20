import React from 'react';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const SkillBreakdown = ({ skills = {} }) => {
  const labels = Object.keys(skills).length > 0 
    ? Object.keys(skills) 
    : ['Technical', 'Behavioral', 'Communication', 'Problem Solving', 'Leadership', 'System Design'];
  
  const values = Object.keys(skills).length > 0 
    ? Object.values(skills) 
    : [0, 0, 0, 0, 0, 0];

  const data = {
    labels,
    datasets: [
      {
        label: 'Skill Level',
        data: values,
        backgroundColor: 'rgba(59, 130, 246, 0.2)',
        borderColor: 'rgba(59, 130, 246, 1)',
        borderWidth: 2,
        pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
    },
    scales: {
      r: {
        beginAtZero: true,
        max: 100,
        ticks: {
          stepSize: 20,
          color: '#6b7280',
          backdropColor: 'transparent',
        },
        grid: { color: 'rgba(75, 85, 99, 0.3)' },
        pointLabels: { color: '#9ca3af', font: { size: 11 } },
      },
    },
  };

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-white font-semibold mb-4">Skill Breakdown</h3>
      <div className="h-64">
        <Radar data={data} options={options} />
      </div>
    </div>
  );
};

export default SkillBreakdown;
