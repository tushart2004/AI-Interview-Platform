import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getSession } from '../redux/interviewSlice';
import FeedbackCard from '../components/feedback/FeedbackCard';
import ImprovementTips from '../components/feedback/ImprovementTips';
import BetterAnswerSuggestion from '../components/feedback/BetterAnswerSuggestion';
import Loading from '../components/common/Loading';
import api from '../services/api';
import {
  FiArrowLeft,
  FiBarChart2,
  FiRepeat,
} from 'react-icons/fi';

const ResultsPage = () => {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const { session, loading } = useSelector((state) => state.interview);
  const [responses, setResponses] = useState([]);
  const [feedbackReport, setFeedbackReport] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    if (sessionId) {
      dispatch(getSession(sessionId));
      // Fetch responses for this session
      api.get(`/responses/session/${sessionId}`).then((res) => {
        setResponses(res.data?.data?.responses || res.data?.responses || []);
      }).catch(() => {});
      // Fetch feedback report
      api.get(`/feedback/session/${sessionId}`).then((res) => {
        setFeedbackReport(res.data?.data?.report || res.data?.report || res.data);
      }).catch(() => {});
    }
  }, [sessionId, dispatch]);

  if (loading) return <Loading text="Loading results..." />;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'answers', label: 'Answers' },
    { id: 'feedback', label: 'AI Feedback' },
  ];

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="text-gray-400 hover:text-white">
              <FiArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl font-bold text-white">Interview Results</h1>
              <p className="text-sm text-gray-500">
                {session?.jobRole || 'General'} · {session?.simulationMode || 'Normal'} ·{' '}
                {session?.createdAt ? new Date(session.createdAt).toLocaleDateString() : ''}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              to="/interview/setup"
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm"
            >
              <FiRepeat className="w-4 h-4" /> Practice Again
            </Link>
            <Link
              to="/analytics"
              className="flex items-center gap-2 bg-gray-700 hover:bg-gray-600 text-white px-4 py-2 rounded-lg text-sm"
            >
              <FiBarChart2 className="w-4 h-4" /> Analytics
            </Link>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-800 rounded-xl p-1 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Score summary — use feedbackReport if available, fallback to session */}
            <FeedbackCard
              feedback={feedbackReport || {
                overallScore: session?.overallScore,
                verdict: session?.aiFeedback?.overallVerdict,
                scores: {
                  knowledge: session?.knowledgeScore,
                  communication: session?.communicationScore,
                  confidence: session?.confidenceScore,
                  technical: session?.technicalScore,
                },
                strengths: session?.aiFeedback?.strengths,
                weaknesses: session?.aiFeedback?.weaknesses,
              }}
            />

            {/* Emotion & speech summaries */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {session?.emotionSummary && (
                <div className="bg-gray-800 rounded-xl p-5">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Emotion Summary</h4>
                  <div className="space-y-2">
                    {Object.entries(session.emotionSummary).map(([key, val]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="text-white font-medium">{typeof val === 'number' ? `${val}%` : typeof val === 'string' ? val : JSON.stringify(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {session?.speechSummary && (
                <div className="bg-gray-800 rounded-xl p-5">
                  <h4 className="text-sm font-medium text-gray-300 mb-3">Speech Summary</h4>
                  <div className="space-y-2">
                    {Object.entries(session.speechSummary).map(([key, val]) => (
                      <div key={key} className="flex justify-between text-sm">
                        <span className="text-gray-400 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="text-white font-medium">{typeof val === 'number' ? Math.round(val) : typeof val === 'string' ? val : JSON.stringify(val)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'answers' && (
          <div className="space-y-4">
            {responses.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No responses recorded.</p>
            ) : (
              responses.map((resp, idx) => (
                <div key={resp._id || idx} className="bg-gray-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Question {idx + 1}</span>
                    <span className={`text-sm font-bold ${
                      (resp.score || 0) >= 70 ? 'text-green-400' : (resp.score || 0) >= 40 ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {resp.score || 0}/100
                    </span>
                  </div>
                  <p className="text-white text-sm">{resp.questionId?.description || resp.questionId?.title || resp.question?.questionText || resp.questionText || 'N/A'}</p>
                  <div className="bg-gray-900 rounded-lg p-3">
                    <p className="text-sm text-gray-300">{resp.answerText || 'No answer'}</p>
                  </div>
                  {resp.feedback && (
                    <p className="text-sm text-gray-500 italic">{typeof resp.feedback === 'string' ? resp.feedback : resp.feedback?.text || JSON.stringify(resp.feedback)}</p>
                  )}
                  {resp.betterAnswer && (
                    <BetterAnswerSuggestion
                      question={resp.question?.questionText || ''}
                      userAnswer={resp.answerText}
                      betterAnswer={resp.betterAnswer}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'feedback' && (
          <div className="space-y-6">
            {feedbackReport ? (
              <>
                <FeedbackCard feedback={feedbackReport} />
                <ImprovementTips
                  tips={feedbackReport.improvementTips}
                  improvementPlan={feedbackReport.improvementPlan}
                />
              </>
            ) : (
              <p className="text-gray-500 text-center py-8">
                AI feedback report is being generated or not available yet.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultsPage;
