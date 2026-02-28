import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchDashboard, fetchImprovementSuggestions, fetchPeerComparison } from '../redux/analyticsSlice';
import PerformanceChart from '../components/dashboard/PerformanceChart';
import SkillBreakdown from '../components/dashboard/SkillBreakdown';
import WeakAreaDetector from '../components/dashboard/WeakAreaDetector';
import Loading from '../components/common/Loading';
import { FiBarChart2, FiTrendingUp, FiUsers } from 'react-icons/fi';

const AnalyticsPage = () => {
  const dispatch = useDispatch();
  const { dashboard, suggestions, peerComparison, loading } = useSelector((state) => state.analytics);
  const { sessions } = useSelector((state) => state.interview);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(fetchImprovementSuggestions());
    dispatch(fetchPeerComparison());
  }, [dispatch]);

  if (loading && !dashboard) return <Loading text="Loading analytics..." />;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiBarChart2 className="text-blue-400" /> Performance Analytics
          </h1>
          <p className="text-gray-500 text-sm mt-1">Deep dive into your interview performance</p>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PerformanceChart sessions={sessions} />
          <SkillBreakdown skills={dashboard?.skillScores} />
        </div>

        {/* Weak Areas */}
        <WeakAreaDetector weakAreas={dashboard?.weakAreas} />

        {/* Suggestions */}
        {suggestions && (
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
              <FiTrendingUp className="text-green-400" /> AI Improvement Suggestions
            </h3>
            <div className="space-y-3">
              {(suggestions.suggestions || []).map((s, i) => (
                <div key={i} className="bg-gray-900 rounded-lg p-4">
                  <p className="text-sm text-white">{typeof s === 'string' ? s : s?.suggestion || JSON.stringify(s)}</p>
                  {s.category && <span className="text-xs text-gray-500 mt-1 block">{s.category}</span>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Peer Comparison */}
        {peerComparison && (
          <div className="bg-gray-800 rounded-xl p-6">
            <h3 className="text-white font-semibold flex items-center gap-2 mb-4">
              <FiUsers className="text-purple-400" /> Peer Comparison
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gray-900 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500">Your Avg Score</p>
                <p className="text-xl font-bold text-white">{peerComparison.userAvg || 0}%</p>
              </div>
              <div className="bg-gray-900 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500">Peer Avg Score</p>
                <p className="text-xl font-bold text-gray-400">{peerComparison.peerAvg || 0}%</p>
              </div>
              <div className="bg-gray-900 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500">Percentile</p>
                <p className="text-xl font-bold text-blue-400">{peerComparison.percentile || 0}th</p>
              </div>
              <div className="bg-gray-900 rounded-lg p-4 text-center">
                <p className="text-xs text-gray-500">Total Users</p>
                <p className="text-xl font-bold text-gray-400">{peerComparison.totalUsers || 0}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsPage;
