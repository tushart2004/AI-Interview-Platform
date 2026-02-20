import React from 'react';

const emotionEmojis = {
  neutral: { emoji: '😐', color: 'text-gray-400' },
  happy: { emoji: '😊', color: 'text-green-400' },
  focused: { emoji: '🎯', color: 'text-blue-400' },
  confused: { emoji: '😕', color: 'text-yellow-400' },
  nervous: { emoji: '😰', color: 'text-red-400' },
  sad: { emoji: '😞', color: 'text-indigo-400' },
  surprised: { emoji: '😮', color: 'text-purple-400' },
};

const EmotionIndicator = ({ emotion, confidence, engagement, compact = false }) => {
  const emotionData = emotionEmojis[emotion] || emotionEmojis.neutral;

  if (compact) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-lg">{emotionData.emoji}</span>
        <span className={`text-xs font-medium ${emotionData.color}`}>
          {emotion?.charAt(0).toUpperCase() + emotion?.slice(1)}
        </span>
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <h4 className="text-xs text-gray-500 uppercase tracking-wider mb-3">Emotion Analysis</h4>
      
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{emotionData.emoji}</span>
        <div>
          <p className={`font-semibold ${emotionData.color}`}>
            {emotion?.charAt(0).toUpperCase() + emotion?.slice(1) || 'N/A'}
          </p>
          <p className="text-xs text-gray-500">Current Emotion</p>
        </div>
      </div>

      {/* Metrics */}
      <div className="space-y-2">
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-400">Confidence</span>
            <span className="text-blue-400">{confidence || 0}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div className="bg-blue-500 h-1.5 rounded-full transition-all" style={{ width: `${confidence || 0}%` }}></div>
          </div>
        </div>
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-gray-400">Engagement</span>
            <span className="text-green-400">{engagement || 0}%</span>
          </div>
          <div className="w-full bg-gray-700 rounded-full h-1.5">
            <div className="bg-green-500 h-1.5 rounded-full transition-all" style={{ width: `${engagement || 0}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmotionIndicator;
