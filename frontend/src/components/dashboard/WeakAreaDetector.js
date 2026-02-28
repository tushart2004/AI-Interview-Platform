import React from 'react';
import { FiAlertTriangle, FiTrendingDown } from 'react-icons/fi';

const WeakAreaDetector = ({ weakAreas = [] }) => {
  if (weakAreas.length === 0) {
    return (
      <div className="bg-gray-800 rounded-xl p-6">
        <h3 className="text-white font-semibold mb-4">Weak Areas</h3>
        <p className="text-gray-500 text-sm">
          Complete more interviews to identify areas for improvement.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
        <FiAlertTriangle className="text-yellow-400" />
        Areas to Improve
      </h3>
      <div className="space-y-3">
        {weakAreas.map((area, idx) => (
          <div key={idx} className="flex items-center justify-between bg-gray-900 rounded-lg p-3">
            <div className="flex items-center gap-3">
              <FiTrendingDown className="text-red-400 w-4 h-4" />
              <div>
                <p className="text-sm text-white font-medium">{typeof area === 'string' ? area : area.category || 'Unknown'}</p>
                {area.tip && <p className="text-xs text-gray-500 mt-0.5">{typeof area.tip === 'string' ? area.tip : JSON.stringify(area.tip)}</p>}
              </div>
            </div>
            {area.score !== undefined && (
              <span className="text-sm font-mono text-red-400">{area.score}%</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default WeakAreaDetector;
