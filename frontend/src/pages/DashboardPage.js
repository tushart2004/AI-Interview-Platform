import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { questionAPI, userAPI } from '../services/api';
import { FaPlay, FaChartBar, FaTrophy, FaBook } from 'react-icons/fa';

const DashboardPage = () => {
  const { user } = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [recentResponses, setRecentResponses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes] = await Promise.all([userAPI.getUserStats()]);

        setStats(statsRes.data.data.stats);
        setLoading(false);
      } catch (error) {
        toast.error('Failed to load dashboard data');
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <p>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      {/* Welcome Section */}
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-2">Welcome, {user?.name}! 👋</h1>
        <p className="text-gray-600">
          Target Role: <span className="font-semibold text-blue-600">{user?.targetRole}</span>
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Interviews</p>
              <p className="text-3xl font-bold text-blue-600">{stats?.totalInterviews || 0}</p>
            </div>
            <FaPlay className="text-4xl text-blue-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Average Score</p>
              <p className="text-3xl font-bold text-green-600">{user?.averageScore || 0}%</p>
            </div>
            <FaTrophy className="text-4xl text-green-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Evaluated Responses</p>
              <p className="text-3xl font-bold text-purple-600">{stats?.evaluatedResponses || 0}</p>
            </div>
            <FaChartBar className="text-4xl text-purple-600 opacity-20" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm">Total Responses</p>
              <p className="text-3xl font-bold text-orange-600">{stats?.totalResponses || 0}</p>
            </div>
            <FaBook className="text-4xl text-orange-600 opacity-20" />
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-lg p-12 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to Practice?</h2>
        <p className="text-lg mb-8">Start a new interview session and get AI-powered feedback to improve your skills</p>
        <Link
          to="/interview"
          className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-bold hover:bg-gray-100"
        >
          Start Interview
        </Link>
      </div>

      {/* Quick Links */}
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/interview"
          className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
        >
          <h3 className="text-xl font-bold mb-2">🎯 Start New Interview</h3>
          <p className="text-gray-600">Begin a new practice session with AI-generated questions</p>
        </Link>

        <Link
          to="/profile"
          className="block bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
        >
          <h3 className="text-xl font-bold mb-2">👤 View Profile</h3>
          <p className="text-gray-600">Check your profile and view your interview history</p>
        </Link>
      </div>
    </div>
  );
};

export default DashboardPage;
