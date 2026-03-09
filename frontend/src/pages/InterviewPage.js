import React, { useState, useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import {
  submitAnswer,
  completeInterview,
  pauseInterview,
  resumeInterview,
  getSession,
  clearInterview,
} from '../redux/interviewSlice';
import WebcamMonitor from '../components/interview/WebcamMonitor';
import SpeechRecognizer from '../components/interview/SpeechRecognizer';
import QuestionDisplay from '../components/interview/QuestionDisplay';
import AnswerInput from '../components/interview/AnswerInput';
import InterviewTimer from '../components/interview/InterviewTimer';
import InterviewControls from '../components/interview/InterviewControls';
import EmotionIndicator from '../components/interview/EmotionIndicator';
import Loading from '../components/common/Loading';
import toast from 'react-hot-toast';

const InterviewPage = () => {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    session,
    currentQuestion,
    currentRound,
    totalRounds,
    aiResponse,
    evaluation,
    isInterviewActive,
    isPaused,
    loading,
    submitting,
  } = useSelector((state) => state.interview);

  const { currentEmotion, confidenceLevel, engagementLevel } = useSelector(
    (state) => state.webcam
  );

  const [speechTranscript, setSpeechTranscript] = useState('');
  const [showEvaluation, setShowEvaluation] = useState(false);

  // Load session if not in state
  useEffect(() => {
    if (!session && sessionId) {
      dispatch(getSession(sessionId));
    }
  }, [session, sessionId, dispatch]);

  // Show evaluation overlay when new evaluation arrives
  useEffect(() => {
    if (evaluation) {
      setShowEvaluation(true);
      const timer = setTimeout(() => setShowEvaluation(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [evaluation]);

  const handleSubmitAnswer = useCallback(
    async (answer) => {
      if (!sessionId) return;

      try {
        const result = await dispatch(
          submitAnswer({
            sessionId,
            answerData: {
              questionId: currentQuestion?._id,
              answerText: answer,
              answerTranscript: speechTranscript || answer,
              emotionSnapshots: [{ emotion: currentEmotion, confidence: confidenceLevel, engagement: engagementLevel }],
            },
          })
        ).unwrap();

        setSpeechTranscript('');

        if (result.isComplete) {
          toast.success('Interview completed!');
          navigate(`/results/${sessionId}`);
        }
      } catch (err) {
        toast.error(typeof err === 'string' ? err : err?.message || 'Failed to submit answer');
      }
    },
    [sessionId, dispatch, navigate, speechTranscript, currentEmotion, confidenceLevel, currentQuestion]
  );

  const handlePause = () => dispatch(pauseInterview(sessionId));
  const handleResume = () => dispatch(resumeInterview(sessionId));

  const handleEnd = async () => {
    if (window.confirm('Are you sure you want to end the interview?')) {
      try {
        await dispatch(completeInterview(sessionId)).unwrap();
        navigate(`/results/${sessionId}`);
      } catch (err) {
        toast.error('Failed to end interview');
      }
    }
  };

  const handleSkip = () => {
    handleSubmitAnswer('[SKIPPED]');
  };

  const handleTimeUp = () => {
    toast('Time is up!', { icon: '⏰' });
    handleEnd();
  };

  const handleTranscriptChange = useCallback((t) => setSpeechTranscript(t), []);

  if (loading) return <Loading text="Loading interview session..." fullScreen />;

  if (!isInterviewActive && !currentQuestion) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-400 mb-4">Interview session not found or has ended.</p>
          <button
            onClick={() => { dispatch(clearInterview()); navigate('/interview/setup'); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Start New Interview
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 py-4 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6 bg-gray-800 rounded-xl p-4">
          <div className="flex items-center gap-4">
            <InterviewTimer totalSeconds={1800} onTimeUp={handleTimeUp} isPaused={isPaused} />
            <div className="text-sm text-gray-400">
              Round <span className="text-white font-bold">{currentRound}</span> / {totalRounds}
            </div>
            <EmotionIndicator
              emotion={currentEmotion}
              confidence={confidenceLevel}
              engagement={engagementLevel}
              compact
            />
          </div>
          <InterviewControls
            isPaused={isPaused}
            onPause={handlePause}
            onResume={handleResume}
            onEnd={handleEnd}
            onSkip={handleSkip}
            isSubmitting={submitting}
          />
        </div>

        {/* Main content grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left sidebar - Webcam */}
          <div className="lg:col-span-1 space-y-4">
            <WebcamMonitor />
            <EmotionIndicator
              emotion={currentEmotion}
              confidence={confidenceLevel}
              engagement={engagementLevel}
            />
          </div>

          {/* Main area - Question & Answer */}
          <div className="lg:col-span-3 space-y-4">
            <QuestionDisplay
              question={currentQuestion}
              roundNumber={currentRound}
              totalRounds={totalRounds}
              aiMessage={aiResponse}
            />

            {/* Evaluation Overlay */}
            {showEvaluation && evaluation && (
              <div className="bg-gray-800 rounded-xl p-4 border border-blue-500/30 animate-fadeIn">
                <h4 className="text-sm font-medium text-blue-400 mb-2">Quick Evaluation — Score: {evaluation.overallScore}/100</h4>
                <div className="flex flex-wrap gap-3">
                  {['relevance', 'clarity', 'completeness', 'technicalAccuracy', 'structuredThinking', 'depth'].map((key) => (
                    evaluation[key] != null && (
                      <div key={key} className="text-center">
                        <p className="text-xs text-gray-500 capitalize">{key.replace(/([A-Z])/g, ' $1')}</p>
                        <p className={`text-sm font-bold ${evaluation[key] >= 70 ? 'text-green-400' : evaluation[key] >= 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {evaluation[key]}/100
                        </p>
                      </div>
                    )
                  ))}
                </div>
                {evaluation.feedback && (
                  <p className="text-sm text-gray-400 mt-2">{typeof evaluation.feedback === 'string' ? evaluation.feedback : evaluation.feedback?.text || JSON.stringify(evaluation.feedback)}</p>
                )}
              </div>
            )}

            {/* Speech Recognizer */}
            <SpeechRecognizer
              onTranscriptChange={handleTranscriptChange}
              onStop={(text) => setSpeechTranscript(text)}
            />

            {/* Answer Input */}
            <AnswerInput
              onSubmit={handleSubmitAnswer}
              isSubmitting={submitting}
              speechTranscript={speechTranscript}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default InterviewPage;
