import React from 'react';
import { FiBookOpen, FiTarget, FiClock } from 'react-icons/fi';

const priorityColors = {
  high: 'border-red-500 bg-red-500/10',
  medium: 'border-yellow-500 bg-yellow-500/10',
  low: 'border-green-500 bg-green-500/10',
};

const ImprovementTips = ({ tips = [], improvementPlan }) => {
  return (
    <div className="bg-gray-800 rounded-xl p-6 space-y-4">
      <h3 className="text-white font-semibold flex items-center gap-2">
        <FiTarget className="text-blue-400" />
        Improvement Tips
      </h3>

      {/* Tips list */}
      {tips.length > 0 && (
        <div className="space-y-2">
          {tips.map((tip, i) => (
            <div
              key={i}
              className={`border-l-4 rounded-r-lg p-3 ${
                priorityColors[tip.priority] || 'border-gray-500 bg-gray-900'
              }`}
            >
              <p className="text-sm text-white">{typeof tip === 'string' ? tip : tip?.tip || JSON.stringify(tip)}</p>
              {tip.category && (
                <span className="text-xs text-gray-500 mt-1 block">{tip.category}</span>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Improvement Plan */}
      {improvementPlan && (
        <div className="space-y-3 mt-4">
          <h4 className="text-sm text-gray-300 font-medium flex items-center gap-2">
            <FiClock className="text-purple-400" />
            Improvement Plan
          </h4>

          {['shortTerm', 'mediumTerm', 'longTerm'].map((term) => {
            const items = improvementPlan[term];
            if (!items?.length) return null;
            const labels = { shortTerm: 'This Week', mediumTerm: 'This Month', longTerm: 'Long Term' };
            return (
              <div key={term}>
                <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">
                  {labels[term]}
                </p>
                <ul className="space-y-1">
                  {items.map((item, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <FiBookOpen className="w-3 h-3 mt-1 text-blue-400 flex-shrink-0" />
                      <div>
                        <span>{typeof item === 'string' ? item : item?.action || JSON.stringify(item)}</span>
                        {item.resource && (
                          <span className="text-xs text-blue-400 ml-2">({item.resource})</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ImprovementTips;
