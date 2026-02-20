import React from 'react';
import useTimer from '../../hooks/useTimer';
import { FiClock } from 'react-icons/fi';

const InterviewTimer = ({ totalSeconds = 1800, onTimeUp, isPaused = false }) => {
  const { seconds, formatTime, isRunning, start, pause } = useTimer(totalSeconds, {
    autoStart: true,
    onComplete: onTimeUp,
  });

  React.useEffect(() => {
    if (isPaused && isRunning) pause();
    if (!isPaused && !isRunning && seconds > 0) start();
  }, [isPaused, isRunning, pause, start, seconds]);

  const urgencyClass = seconds < 60
    ? 'text-red-400 animate-pulse'
    : seconds < 300
    ? 'text-yellow-400'
    : 'text-green-400';

  return (
    <div className="flex items-center gap-2 bg-gray-800 rounded-lg px-4 py-2">
      <FiClock className={`w-4 h-4 ${urgencyClass}`} />
      <span className={`font-mono text-lg font-bold ${urgencyClass}`}>
        {formatTime()}
      </span>
    </div>
  );
};

export default InterviewTimer;
