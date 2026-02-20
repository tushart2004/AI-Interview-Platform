import React, { useState } from 'react';
import { FiSend, FiEdit3 } from 'react-icons/fi';

const AnswerInput = ({ onSubmit, isSubmitting, speechTranscript = '' }) => {
  const [answer, setAnswer] = useState('');
  const [mode, setMode] = useState('text'); // 'text' or 'speech'

  React.useEffect(() => {
    if (speechTranscript && mode === 'speech') {
      setAnswer(speechTranscript);
    }
  }, [speechTranscript, mode]);

  const handleSubmit = () => {
    if (!answer.trim()) return;
    onSubmit(answer.trim());
    setAnswer('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      handleSubmit();
    }
  };

  return (
    <div className="bg-gray-800 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h4 className="text-sm font-medium text-gray-300">Your Answer</h4>
        <div className="flex bg-gray-700 rounded-lg overflow-hidden">
          <button
            onClick={() => setMode('text')}
            className={`px-3 py-1 text-xs ${mode === 'text' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}
          >
            <FiEdit3 className="inline w-3 h-3 mr-1" />
            Type
          </button>
          <button
            onClick={() => setMode('speech')}
            className={`px-3 py-1 text-xs ${mode === 'speech' ? 'bg-blue-600 text-white' : 'text-gray-400'}`}
          >
            Speech
          </button>
        </div>
      </div>

      <textarea
        value={answer}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={mode === 'speech' 
          ? 'Your speech will appear here. You can also edit it.'
          : 'Type your answer here... (Ctrl+Enter to submit)'
        }
        rows={5}
        className="w-full bg-gray-900 text-white rounded-lg p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-600 text-sm"
      />

      <div className="flex items-center justify-between mt-3">
        <span className="text-xs text-gray-500">
          {answer.length > 0 ? `${answer.split(/\s+/).filter(Boolean).length} words` : ''}
        </span>
        <button
          onClick={handleSubmit}
          disabled={!answer.trim() || isSubmitting}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white px-6 py-2 rounded-lg text-sm font-medium transition-colors"
        >
          {isSubmitting ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Evaluating...
            </>
          ) : (
            <>
              <FiSend className="w-4 h-4" />
              Submit Answer
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default AnswerInput;
