import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Loading from '../components/common/Loading';
import { FiUsers, FiSearch, FiEye, FiBarChart2 } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const RecruiterPage = () => {
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadCandidates();
  }, []);

  const loadCandidates = async () => {
    try {
      const { data } = await api.get('/recruiter/candidates');
      setCandidates(data.candidates || []);
    } catch (err) {
      toast.error('Failed to load candidates');
    } finally {
      setLoading(false);
    }
  };

  const filtered = candidates.filter(
    (c) =>
      c.name?.toLowerCase().includes(search.toLowerCase()) ||
      c.email?.toLowerCase().includes(search.toLowerCase()) ||
      c.targetRole?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) return <Loading text="Loading candidates..." />;

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <FiUsers className="text-blue-400" /> Recruiter Panel
          </h1>
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidates..."
              className="bg-gray-800 text-white pl-10 pr-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
            />
          </div>
        </div>

        {/* Candidates grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((candidate) => (
            <div key={candidate._id} className="bg-gray-800 rounded-xl p-5 hover:bg-gray-750 transition-colors">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-bold text-blue-400">
                    {candidate.name?.charAt(0)?.toUpperCase() || '?'}
                  </span>
                </div>
                <div>
                  <p className="text-white font-medium text-sm">{candidate.name}</p>
                  <p className="text-gray-500 text-xs">{candidate.email}</p>
                </div>
              </div>

              <div className="space-y-1 text-sm mb-4">
                <div className="flex justify-between">
                  <span className="text-gray-500">Target Role</span>
                  <span className="text-gray-300">{candidate.targetRole || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Level</span>
                  <span className="text-purple-400">Level {candidate.level || 1}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Sessions</span>
                  <span className="text-gray-300">{candidate.totalSessions || 0}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Avg Score</span>
                  <span className={`font-bold ${
                    (candidate.avgScore || 0) >= 70 ? 'text-green-400' : 'text-yellow-400'
                  }`}>
                    {candidate.avgScore || 0}%
                  </span>
                </div>
              </div>

              {/* Skills */}
              {candidate.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {candidate.skills.slice(0, 5).map((skill) => (
                    <span key={skill} className="bg-gray-700 text-gray-300 px-2 py-0.5 rounded text-xs">
                      {skill}
                    </span>
                  ))}
                  {candidate.skills.length > 5 && (
                    <span className="text-xs text-gray-500">+{candidate.skills.length - 5}</span>
                  )}
                </div>
              )}

              <div className="flex gap-2">
                <button className="flex-1 flex items-center justify-center gap-1 bg-gray-700 hover:bg-gray-600 text-white py-2 rounded-lg text-xs">
                  <FiEye className="w-3 h-3" /> View Details
                </button>
                <button className="flex-1 flex items-center justify-center gap-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-xs">
                  <FiBarChart2 className="w-3 h-3" /> Analytics
                </button>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <p className="text-center text-gray-500 py-12">No candidates found</p>
        )}
      </div>
    </div>
  );
};

export default RecruiterPage;
