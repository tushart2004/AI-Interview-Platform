import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { userAPI } from '../services/api';
import { FaUser, FaBriefcase, FaCalendar } from 'react-icons/fa';

const ProfilePage = () => {
  const [user, setUser] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    targetRole: '',
    experience: '',
  });

  const jobRoles = [
    'Software Engineer',
    'Frontend Developer',
    'Backend Developer',
    'Full Stack Developer',
    'Data Scientist',
    'DevOps Engineer',
    'Product Manager',
    'Other',
  ];

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await userAPI.getUserProfile();
        setUser(response.data.data.user);
        setFormData({
          name: response.data.data.user.name,
          targetRole: response.data.data.user.targetRole,
          experience: response.data.data.user.experience,
        });
        setLoading(false);
      } catch (error) {
        toast.error('Failed to load profile');
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = async () => {
    try {
      const response = await userAPI.updateUserProfile(formData);
      setUser(response.data.data.user);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <p>Loading profile...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-2xl">
      <h1 className="text-4xl font-bold mb-8">My Profile</h1>

      <div className="bg-white rounded-lg shadow-md p-8 space-y-6">
        {/* Profile Header */}
        <div className="flex items-center gap-4 pb-6 border-b">
          <div className="bg-blue-600 text-white w-16 h-16 rounded-full flex items-center justify-center text-2xl">
            <FaUser />
          </div>
          <div>
            <h2 className="text-2xl font-bold">{user?.name}</h2>
            <p className="text-gray-600">{user?.email}</p>
          </div>
        </div>

        {isEditing ? (
          <div className="space-y-6">
            {/* Name */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2">Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            {/* Target Role */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
                <FaBriefcase />
                Target Job Role
              </label>
              <select
                name="targetRole"
                value={formData.targetRole}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {jobRoles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>

            {/* Experience */}
            <div>
              <label className="block text-gray-700 font-semibold mb-2 flex items-center gap-2">
                <FaCalendar />
                Experience Level
              </label>
              <select
                name="experience"
                value={formData.experience}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="0-1 year">0-1 year</option>
                <option value="1-3 years">1-3 years</option>
                <option value="3-5 years">3-5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-4">
              <button
                onClick={handleSave}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700"
              >
                Save Changes
              </button>
              <button
                onClick={() => setIsEditing(false)}
                className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg font-bold hover:bg-gray-400"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Profile Information */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700">Email:</span>
                <span className="text-gray-900">{user?.email}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700 flex items-center gap-2">
                  <FaBriefcase />
                  Target Role:
                </span>
                <span className="text-gray-900">{user?.targetRole}</span>
              </div>

              <div className="flex justify-between items-center">
                <span className="font-semibold text-gray-700 flex items-center gap-2">
                  <FaCalendar />
                  Experience:
                </span>
                <span className="text-gray-900">{user?.experience}</span>
              </div>
            </div>

            {/* Statistics */}
            <div className="border-t pt-6 grid grid-cols-2 gap-4">
              <div className="bg-blue-50 p-4 rounded">
                <p className="text-gray-700 text-sm mb-1">Total Interviews</p>
                <p className="text-2xl font-bold text-blue-600">{user?.totalInterviews || 0}</p>
              </div>
              <div className="bg-green-50 p-4 rounded">
                <p className="text-gray-700 text-sm mb-1">Average Score</p>
                <p className="text-2xl font-bold text-green-600">{user?.averageScore || 0}%</p>
              </div>
            </div>

            {/* Edit Button */}
            <button
              onClick={() => setIsEditing(true)}
              className="w-full bg-blue-600 text-white py-2 rounded-lg font-bold hover:bg-blue-700"
            >
              Edit Profile
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ProfilePage;
