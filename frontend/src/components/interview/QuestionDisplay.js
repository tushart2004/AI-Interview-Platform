import React from 'react';
import { FiHelpCircle, FiCode, FiUser, FiSettings } from 'react-icons/fi';

const categoryIcons = {
  Technical: FiCode,
  Behavioral: FiUser,
  HR: FiHelpCircle,
  'System Design': FiSettings,
  'Coding Logic': FiCode,
  default: FiHelpCircle,
};

const difficultyColors = {
  Easy: 'bg-green-600',
  Medium: 'bg-yellow-600',
  Hard: 'bg-red-600',
};

const QuestionDisplay = ({ question, roundNumber, totalRounds, aiMessage }) => {
  if (!question) return null;

  const Icon = categoryIcons[question.category] || categoryIcons.default;

  return (
    <div className="bg-gray-800 rounded-xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600/20 rounded-lg flex items-center justify-center">
            <Icon className="w-5 h-5 text-blue-400" />
          </div>
          <div>
            <span className="text-xs text-gray-500 uppercase tracking-wider">
              Question {roundNumber} of {totalRounds}
            </span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-gray-400">{question.category}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full text-white ${difficultyColors[question.difficulty] || 'bg-gray-600'}`}>
                {question.difficulty}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Interviewer Message */}
      {aiMessage && (
        <div className="bg-gray-900/50 rounded-lg p-4 mb-4 border-l-4 border-purple-500">
          <p className="text-sm text-gray-300 italic">
            {typeof aiMessage === 'string'
              ? aiMessage
              : aiMessage?.greeting
                ? `${aiMessage.greeting}${aiMessage.rules ? ' ' + aiMessage.rules : ''}`
                : aiMessage?.closing
                  ? `${aiMessage.closing}${aiMessage.encouragement ? ' ' + aiMessage.encouragement : ''}`
                  : aiMessage?.message || aiMessage?.text || ''}
          </p>
        </div>
      )}

      {/* Question text */}
      <div className="bg-gray-900 rounded-lg p-4">
        <p className="text-white text-lg leading-relaxed">{question.description || question.title || question.questionText || question.text}</p>
      </div>

      {/* Coding metadata */}
      {question.category === 'Coding Logic' && question.codingMeta && (
        <div className="mt-4 bg-gray-900 rounded-lg p-4 border border-gray-700">
          <h5 className="text-sm font-medium text-yellow-400 mb-2">Starter Code</h5>
          <pre className="text-sm text-gray-300 bg-black p-3 rounded overflow-x-auto">
            <code>{question.codingMeta.starterCode}</code>
          </pre>
          {question.codingMeta.timeLimit && (
            <p className="text-xs text-gray-500 mt-2">
              Time Limit: {question.codingMeta.timeLimit} seconds
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default QuestionDisplay;
