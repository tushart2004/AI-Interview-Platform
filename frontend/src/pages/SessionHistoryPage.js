import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSessionHistory } from '../redux/interviewSlice';
import InterviewHistory from '../components/profile/InterviewHistory';
import Loading from '../components/common/Loading';
import { FiClock } from 'react-icons/fi';

const SessionHistoryPage = () => {
  const dispatch = useDispatch();
  const { sessions, totalSessions, loading } = useSelector((state) => state.interview);

  useEffect(() => {
    dispatch(getSessionHistory({ limit: 50 }));
  }, [dispatch]);

  if (loading) return <Loading text="Loading history..." />;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
          <FiClock className="text-blue-400" /> Session History
          <span className="text-sm text-gray-500 font-normal">({totalSessions} total)</span>
        </h1>
        <InterviewHistory sessions={sessions} />
      </div>
    </div>
  );
};

export default SessionHistoryPage;
