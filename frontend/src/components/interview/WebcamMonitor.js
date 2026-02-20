import React from 'react';
import { useSelector } from 'react-redux';
import useWebcam from '../../hooks/useWebcam';
import { FiCamera, FiCameraOff, FiEye, FiEyeOff } from 'react-icons/fi';

const WebcamMonitor = ({ onStart, onStop }) => {
  const { videoRef, isActive, startWebcam, stopWebcam } = useWebcam();
  const { currentEmotion, confidenceLevel, stressLevel, eyeContact } = useSelector(
    (state) => state.webcam
  );

  const handleToggle = async () => {
    if (isActive) {
      stopWebcam();
      onStop?.();
    } else {
      await startWebcam();
      onStart?.();
    }
  };

  const emotionColors = {
    neutral: 'text-gray-400',
    happy: 'text-green-400',
    focused: 'text-blue-400',
    confused: 'text-yellow-400',
    nervous: 'text-red-400',
    sad: 'text-indigo-400',
  };

  return (
    <div className="bg-gray-800 rounded-xl overflow-hidden">
      {/* Video feed */}
      <div className="relative aspect-video bg-gray-900">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className={`w-full h-full object-cover ${!isActive ? 'hidden' : ''}`}
        />
        {!isActive && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <FiCameraOff className="w-12 h-12 mx-auto mb-2" />
              <p className="text-sm">Camera is off</p>
            </div>
          </div>
        )}

        {/* Emotion overlay */}
        {isActive && currentEmotion && (
          <div className="absolute top-2 left-2 bg-black bg-opacity-60 rounded-lg px-3 py-1.5">
            <span className={`text-sm font-medium ${emotionColors[currentEmotion] || 'text-gray-300'}`}>
              {currentEmotion?.charAt(0).toUpperCase() + currentEmotion?.slice(1)}
            </span>
          </div>
        )}

        {/* Eye contact indicator */}
        {isActive && (
          <div className="absolute top-2 right-2 bg-black bg-opacity-60 rounded-lg px-2 py-1.5">
            {eyeContact ? (
              <FiEye className="w-4 h-4 text-green-400" />
            ) : (
              <FiEyeOff className="w-4 h-4 text-red-400" />
            )}
          </div>
        )}
      </div>

      {/* Stats bar */}
      <div className="p-3 space-y-2">
        <div className="flex justify-between text-xs">
          <span className="text-gray-400">Confidence</span>
          <span className="text-blue-400">{confidenceLevel}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-1.5">
          <div
            className="bg-blue-500 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${confidenceLevel}%` }}
          ></div>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-gray-400">Stress</span>
          <span className={stressLevel > 60 ? 'text-red-400' : 'text-green-400'}>
            {stressLevel}%
          </span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-1.5">
          <div
            className={`h-1.5 rounded-full transition-all duration-500 ${
              stressLevel > 60 ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${stressLevel}%` }}
          ></div>
        </div>

        {/* Toggle button */}
        <button
          onClick={handleToggle}
          className={`w-full mt-2 py-2 rounded-lg text-sm font-medium transition-colors ${
            isActive
              ? 'bg-red-600 hover:bg-red-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          }`}
        >
          {isActive ? (
            <span className="flex items-center justify-center gap-2"><FiCameraOff /> Stop Camera</span>
          ) : (
            <span className="flex items-center justify-center gap-2"><FiCamera /> Start Camera</span>
          )}
        </button>
      </div>
    </div>
  );
};

export default WebcamMonitor;
