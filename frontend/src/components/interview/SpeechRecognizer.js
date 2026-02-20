import React from 'react';
import useSpeechRecognition from '../../hooks/useSpeechRecognition';
import { FiMic, FiMicOff } from 'react-icons/fi';

const SpeechRecognizer = ({ onTranscriptChange, onStop }) => {
  const {
    transcript,
    interimTranscript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  React.useEffect(() => {
    onTranscriptChange?.(transcript);
  }, [transcript, onTranscriptChange]);

  const handleToggle = () => {
    if (isListening) {
      const finalText = stopListening();
      onStop?.(finalText);
    } else {
      resetTranscript();
      startListening();
    }
  };

  if (!isSupported) {
    return (
      <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-3 text-yellow-300 text-sm">
        Speech recognition is not supported in this browser. Please use Chrome or Edge.
      </div>
    );
  }

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-gray-300">Speech Recognition</h4>
        {isListening && (
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-xs text-red-400">Listening...</span>
          </div>
        )}
      </div>

      {/* Transcript display */}
      <div className="bg-gray-900 rounded-lg p-3 min-h-[80px] max-h-[200px] overflow-y-auto mb-3">
        {transcript || interimTranscript ? (
          <p className="text-sm text-gray-200">
            {transcript}
            {interimTranscript && (
              <span className="text-gray-500 italic"> {interimTranscript}</span>
            )}
          </p>
        ) : (
          <p className="text-sm text-gray-600 italic">
            {isListening ? 'Speak now...' : 'Click the mic to start speaking'}
          </p>
        )}
      </div>

      {/* Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggle}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
            isListening
              ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
              : 'bg-green-600 hover:bg-green-700 text-white'
          }`}
        >
          {isListening ? <FiMicOff className="w-4 h-4" /> : <FiMic className="w-4 h-4" />}
          {isListening ? 'Stop' : 'Speak'}
        </button>

        {transcript && !isListening && (
          <button
            onClick={resetTranscript}
            className="px-3 py-2 text-sm text-gray-400 hover:text-white transition-colors"
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
};

export default SpeechRecognizer;
