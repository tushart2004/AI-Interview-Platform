import React, { useEffect, useState } from 'react';
import api from '../services/api';
import Loading from '../components/common/Loading';
import { FiShield, FiUsers, FiDatabase, FiSettings, FiTrash2, FiPlus } from 'react-icons/fi';
import toast from 'react-hot-toast';

const AdminPage = () => {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [statsRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data.users || []);
    } catch (err) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      toast.success('Role updated');
      loadData();
    } catch (err) {
      toast.error('Failed to update role');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('Delete this user?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast.success('User deleted');
      loadData();
    } catch (err) {
      toast.error('Failed to delete user');
    }
  };

  if (loading) return <Loading text="Loading admin panel..." />;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: FiSettings },
    { id: 'users', label: 'Users', icon: FiUsers },
    { id: 'questions', label: 'Question Banks', icon: FiDatabase },
  ];

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-white flex items-center gap-2 mb-6">
          <FiShield className="text-red-400" /> Admin Panel
        </h1>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-800 rounded-xl p-1 mb-6">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === id ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" /> {label}
            </button>
          ))}
        </div>

        {/* Overview */}
        {activeTab === 'overview' && stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400">Total Users</p>
              <p className="text-2xl font-bold text-white">{stats.totalUsers || 0}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400">Total Sessions</p>
              <p className="text-2xl font-bold text-white">{stats.totalSessions || 0}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400">Total Questions</p>
              <p className="text-2xl font-bold text-white">{stats.totalQuestions || 0}</p>
            </div>
            <div className="bg-gray-800 rounded-xl p-5">
              <p className="text-sm text-gray-400">Avg Platform Score</p>
              <p className="text-2xl font-bold text-white">{stats.avgScore || 0}%</p>
            </div>
          </div>
        )}

        {/* Users */}
        {activeTab === 'users' && (
          <div className="bg-gray-800 rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 border-b border-gray-700">
                  <th className="text-left p-4">Name</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Level</th>
                  <th className="text-left p-4">Joined</th>
                  <th className="text-left p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700">
                {users.map((u) => (
                  <tr key={u._id} className="text-gray-300 hover:bg-gray-750">
                    <td className="p-4 text-white">{u.name}</td>
                    <td className="p-4">{u.email}</td>
                    <td className="p-4">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u._id, e.target.value)}
                        className="bg-gray-900 text-white px-2 py-1 rounded text-xs"
                      >
                        <option value="user">User</option>
                        <option value="admin">Admin</option>
                        <option value="recruiter">Recruiter</option>
                        <option value="mentor">Mentor</option>
                      </select>
                    </td>
                    <td className="p-4">{u.level || 1}</td>
                    <td className="p-4 text-gray-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">
                      <button
                        onClick={() => handleDeleteUser(u._id)}
                        className="text-red-400 hover:text-red-300"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Question Banks */}
        {activeTab === 'questions' && (
          <div className="bg-gray-800 rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Question Banks</h3>
              <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm">
                <FiPlus className="w-4 h-4" /> Create Bank
              </button>
            </div>
            <p className="text-gray-500 text-sm">
              Manage question banks, import/export questions, and configure AI generation settings.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminPage;
