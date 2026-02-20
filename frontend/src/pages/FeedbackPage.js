import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import FeedbackCard from '../components/feedback/FeedbackCard';
import ImprovementTips from '../components/feedback/ImprovementTips';
import Loading from '../components/common/Loading';
import { FiMessageSquare } from 'react-icons/fi';
import toast from 'react-hot-toast';

const FeedbackPage = () => {
  const { sessionId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionId) {
      api.get(`/feedback/session/${sessionId}`)
        .then((res) => setReport(res.data.report || res.data))
        .catch(() => toast.error('Failed to load feedback'))
        .finally(() => setLoading(false));
    }
  }, [sessionId]);

  if (loading) return <Loading text="Loading AI feedback..." />;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2">
          <FiMessageSquare className="text-purple-400" /> AI Feedback Report
        </h1>

        {report ? (
          <>
            <FeedbackCard feedback={report} />
            <ImprovementTips
              tips={report.improvementTips}
              improvementPlan={report.improvementPlan}
            />

            {/* Career suggestions */}
            {report.careerSuggestions?.length > 0 && (
              <div className="bg-gray-800 rounded-xl p-6">
                <h3 className="text-white font-semibold mb-3">Career Suggestions</h3>
                <div className="space-y-2">
                  {report.careerSuggestions.map((s, i) => (
                    <div key={i} className="bg-gray-900 rounded-lg p-3 text-sm text-gray-300">
                      {s}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        ) : (
          <p className="text-gray-500 text-center py-12">
            No feedback report available for this session.
          </p>
        )}
      </div>
    </div>
  );
};

export default FeedbackPage;
