import React from 'react';
import { FiTrendingUp, FiTarget, FiAward, FiClock } from 'react-icons/fi';

const iconMap = {
  sessions: FiTarget,
  score: FiTrendingUp,
  streak: FiAward,
  time: FiClock,
};

const colorMap = {
  sessions: 'from-blue-500 to-blue-600',
  score: 'from-green-500 to-green-600',
  streak: 'from-purple-500 to-purple-600',
  time: 'from-orange-500 to-orange-600',
};

const StatsCards = ({ stats = {} }) => {
  const cards = [
    { key: 'sessions', label: 'Total Sessions', value: stats?.totalSessions || 0 },
    { key: 'score', label: 'Avg Score', value: `${stats?.avgScore || 0}%` },
    { key: 'streak', label: 'Day Streak', value: stats?.currentStreak || 0 },
    { key: 'time', label: 'Practice Hours', value: stats?.totalHours || 0 },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map(({ key, label, value }) => {
        const Icon = iconMap[key];
        return (
          <div key={key} className="bg-gray-800 rounded-xl p-5 hover:bg-gray-750 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${colorMap[key]} flex items-center justify-center`}>
                <Icon className="w-5 h-5 text-white" />
              </div>
            </div>
            <p className="text-2xl font-bold text-white">{value}</p>
            <p className="text-sm text-gray-400 mt-1">{label}</p>
          </div>
        );
      })}
    </div>
  );
};

export default StatsCards;
