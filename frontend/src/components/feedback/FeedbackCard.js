import React from 'react';
import { FiCheckCircle, FiXCircle, FiArrowUp } from 'react-icons/fi';

const verdictColors = {
  'Strong Hire': 'text-green-400 border-green-400',
  'Hire': 'text-green-400 border-green-400',
  'Lean Hire': 'text-yellow-400 border-yellow-400',
  'Lean No Hire': 'text-orange-400 border-orange-400',
  'No Hire': 'text-red-400 border-red-400',
};

const FeedbackCard = ({ feedback }) => {
  if (!feedback) return null;

  const verdict = feedback.overallVerdict || feedback.verdict;
  const score = feedback.overallScore || feedback.overallRating || 0;
  const scores = feedback.dimensionScores || feedback.scores;
  const verdictClass = verdictColors[verdict] || 'text-gray-400 border-gray-400';

  return (
    <div className="bg-gray-800 rounded-xl p-6 space-y-6">
      {/* Verdict */}
      <div className="text-center">
        <div className={`inline-block border-2 rounded-full px-6 py-3 ${verdictClass}`}>
          <p className="text-xl font-bold">{verdict || 'Pending'}</p>
        </div>
        <p className="text-gray-400 text-sm mt-2">
          Overall Score: <span className="text-white font-bold">{score}%</span>
        </p>
      </div>

      {/* Summary */}
      {feedback.summary && (
        <div className="bg-gray-900/50 rounded-lg p-4">
          <p className="text-sm text-gray-300 leading-relaxed">{typeof feedback.summary === 'string' ? feedback.summary : ''}</p>
        </div>
      )}

      {/* Dimension scores */}
      {scores && typeof scores === 'object' && (
        <div>
          <h4 className="text-sm font-medium text-gray-300 mb-3">Score Breakdown</h4>
          <div className="grid grid-cols-2 gap-3">
            {Object.entries(scores).filter(([, v]) => typeof v === 'number').map(([key, value]) => (
              <div key={key} className="bg-gray-900 rounded-lg p-3">
                <p className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                <p className="text-lg font-bold text-white">{value}%</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Strengths */}
      {feedback.strengths?.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-green-400 mb-2">Strengths</h4>
          <ul className="space-y-1">
            {feedback.strengths.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <FiCheckCircle className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                {typeof s === 'string' ? s : s?.text || s?.area || JSON.stringify(s)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {feedback.improvements?.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-yellow-400 mb-2">Areas to Improve</h4>
          <ul className="space-y-1">
            {feedback.improvements.map((item, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <FiArrowUp className="w-4 h-4 text-yellow-400 flex-shrink-0 mt-0.5" />
                {typeof item === 'string' ? item : item?.tip || item?.area || JSON.stringify(item)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Weaknesses */}
      {feedback.weaknesses?.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-red-400 mb-2">Weaknesses</h4>
          <ul className="space-y-1">
            {feedback.weaknesses.map((w, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                <FiXCircle className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                {typeof w === 'string' ? w : w?.text || w?.area || JSON.stringify(w)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default FeedbackCard;
