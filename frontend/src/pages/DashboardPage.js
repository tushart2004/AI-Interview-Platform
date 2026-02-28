import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchDashboard } from '../redux/analyticsSlice';
import { getSessionHistory } from '../redux/interviewSlice';
import StatsCards from '../components/dashboard/StatsCards';
import PerformanceChart from '../components/dashboard/PerformanceChart';
import SkillBreakdown from '../components/dashboard/SkillBreakdown';
import WeakAreaDetector from '../components/dashboard/WeakAreaDetector';
import Loading from '../components/common/Loading';
import { FiArrowRight, FiAward } from 'react-icons/fi';

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { dashboard, loading } = useSelector((state) => state.analytics);
  const { sessions } = useSelector((state) => state.interview);

  useEffect(() => {
    dispatch(fetchDashboard());
    dispatch(getSessionHistory({ limit: 10 }));
  }, [dispatch]);

  if (loading && !dashboard) return <Loading text="Loading dashboard..." />;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Welcome */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.name?.split(' ')[0] || 'User'}!
            </h1>
            <p className="text-gray-500 text-sm mt-1">
              {user?.level && (
                <span className="inline-flex items-center gap-1 bg-purple-600/20 text-purple-400 px-2 py-0.5 rounded-full text-xs mr-2">
                  <FiAward className="w-3 h-3" /> Level {user.level} · {user.xp || 0} XP
                </span>
              )}
              Track your interview preparation progress
            </p>
          </div>
          <Link
            to="/interview/setup"
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
          >
            Start Interview <FiArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Stats Cards */}
        <StatsCards stats={dashboard?.stats} />

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <PerformanceChart sessions={sessions} />
          <SkillBreakdown skills={dashboard?.skillScores || user?.skillScores} />
        </div>

        {/* Weak Areas */}
        <WeakAreaDetector weakAreas={dashboard?.weakAreas} />

        {/* Recent Sessions */}
        {sessions && sessions.length > 0 && (
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <h3 className="text-white font-semibold">Recent Sessions</h3>
              <Link to="/history" className="text-sm text-blue-400 hover:text-blue-300">
                View All
              </Link>
            </div>
            <div className="divide-y divide-gray-700">
              {sessions.slice(0, 5).map((session) => (
                <Link
                  key={session._id}
                  to={`/results/${session._id}`}
                  className="flex items-center justify-between p-4 hover:bg-gray-750 transition-colors"
                >
                  <div>
                    <p className="text-sm text-white font-medium">{session.jobRole || 'General'}</p>
                    <p className="text-xs text-gray-500">
                      {new Date(session.createdAt).toLocaleDateString()} · {session.simulationMode || 'Normal'}
                    </p>
                  </div>
                  <span className={`text-sm font-bold ${
                    (session.overallScore || 0) >= 70 ? 'text-green-400' : 'text-yellow-400'
                  }`}>
                    {session.overallScore || 0}%
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
