import React from 'react';
import { FiMessageSquare } from 'react-icons/fi';

const BetterAnswerSuggestion = ({ question, userAnswer, betterAnswer }) => {
  if (!betterAnswer) return null;

  return (
    <div className="bg-gray-800 rounded-xl p-5 border border-gray-700">
      <div className="flex items-center gap-2 mb-3">
        <FiMessageSquare className="text-purple-400 w-4 h-4" />
        <h4 className="text-sm font-medium text-purple-400">Better Answer Suggestion</h4>
      </div>

      {/* Question */}
      <p className="text-xs text-gray-500 mb-1">Question:</p>
      <p className="text-sm text-gray-300 mb-3">{question}</p>

      {/* User's answer */}
      {userAnswer && (
        <>
          <p className="text-xs text-gray-500 mb-1">Your Answer:</p>
          <div className="bg-gray-900 rounded-lg p-3 mb-3 border-l-4 border-orange-500">
            <p className="text-sm text-gray-400">{userAnswer}</p>
          </div>
        </>
      )}

      {/* Better answer */}
      <p className="text-xs text-gray-500 mb-1">Suggested Better Answer:</p>
      <div className="bg-gray-900 rounded-lg p-3 border-l-4 border-green-500">
        <p className="text-sm text-gray-200">{betterAnswer}</p>
      </div>
    </div>
  );
};

export default BetterAnswerSuggestion;
