import React from 'react';
import { Link } from 'react-router-dom';
import { FiCalendar, FiClock, FiChevronRight } from 'react-icons/fi';

const statusColors = {
  completed: 'bg-green-600',
  in_progress: 'bg-yellow-600',
  abandoned: 'bg-red-600',
  paused: 'bg-gray-600',
};

const InterviewHistory = ({ sessions = [] }) => {
  if (sessions.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-6 text-center text-gray-500">
        <p>No interview sessions yet. Start your first practice!</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-white font-semibold">Interview History</h3>
      </div>
      <div className="divide-y divide-gray-700">
        {sessions.map((session) => (
          <Link
            key={session._id}
            to={`/results/${session._id}`}
            className="flex items-center justify-between p-4 hover:bg-gray-750 transition-colors"
          >
            <div className="flex items-center gap-4">
              <div className={`w-2 h-2 rounded-full ${statusColors[session.status] || 'bg-gray-500'}`}></div>
              <div>
                <p className="text-sm text-white font-medium">
                  {session.jobRole || 'General'} - {session.simulationMode || 'Normal'}
                </p>
                <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                  <span className="flex items-center gap-1">
                    <FiCalendar className="w-3 h-3" />
                    {new Date(session.createdAt).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1">
                    <FiClock className="w-3 h-3" />
                    {session.duration ? `${Math.round(session.duration / 60)}m` : 'N/A'}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {session.overallScore !== undefined && (
                <span className={`text-sm font-bold ${
                  session.overallScore >= 70 ? 'text-green-400' : session.overallScore >= 50 ? 'text-yellow-400' : 'text-red-400'
                }`}>
                  {session.overallScore}%
                </span>
              )}
              <FiChevronRight className="text-gray-500 w-4 h-4" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default InterviewHistory;
