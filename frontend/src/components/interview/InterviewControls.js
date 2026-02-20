import React from 'react';
import { FiPause, FiPlay, FiSquare, FiSkipForward } from 'react-icons/fi';

const InterviewControls = ({
  isPaused,
  onPause,
  onResume,
  onEnd,
  onSkip,
  isSubmitting,
}) => {
  return (
    <div className="flex items-center gap-3">
      {/* Pause / Resume */}
      {isPaused ? (
        <button
          onClick={onResume}
          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <FiPlay className="w-4 h-4" />
          Resume
        </button>
      ) : (
        <button
          onClick={onPause}
          className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          <FiPause className="w-4 h-4" />
          Pause
        </button>
      )}

      {/* Skip question */}
      <button
        onClick={onSkip}
        disabled={isSubmitting}
        className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <FiSkipForward className="w-4 h-4" />
        Skip
      </button>

      {/* End interview */}
      <button
        onClick={onEnd}
        className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        <FiSquare className="w-4 h-4" />
        End Interview
      </button>
    </div>
  );
};

export default InterviewControls;
