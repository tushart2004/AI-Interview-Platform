import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateProfile } from '../redux/authSlice';
import ResumeUploader from '../components/profile/ResumeUploader';
import SkillTags from '../components/profile/SkillTags';
import InterviewHistory from '../components/profile/InterviewHistory';
import toast from 'react-hot-toast';
import { FiUser, FiSave, FiAward, FiTarget } from 'react-icons/fi';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { sessions } = useSelector((state) => state.interview);

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    targetRole: user?.targetRole || '',
    experienceLevel: user?.experienceLevel || 'Mid',
  });

  const [skills, setSkills] = useState(user?.skills || []);

  const handleSave = async () => {
    try {
      await dispatch(updateProfile({ ...formData, skills })).unwrap();
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(typeof err === 'string' ? err : err?.message || 'Failed to update');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold text-white">Profile</h1>

        {/* User info + gamification */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile form */}
          <div className="md:col-span-2 bg-gray-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                <FiUser className="w-8 h-8 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-white">{user?.name}</h2>
                <p className="text-sm text-gray-500">{user?.email}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Name</label>
                <input
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Target Role</label>
                <input
                  value={formData.targetRole}
                  onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                  placeholder="e.g., Full Stack Developer"
                  className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Experience Level</label>
                <select
                  value={formData.experienceLevel}
                  onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
                  className="w-full bg-gray-900 text-white px-4 py-2 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Fresher">Fresher</option>
                  <option value="Junior">Junior</option>
                  <option value="Mid">Mid</option>
                  <option value="Senior">Senior</option>
                  <option value="Lead">Lead</option>
                </select>
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm text-gray-400 mb-2">Skills</label>
              <SkillTags skills={skills} onUpdate={setSkills} />
            </div>

            <button
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg text-sm font-medium flex items-center gap-2"
            >
              <FiSave className="w-4 h-4" /> Save Changes
            </button>
          </div>

          {/* Gamification sidebar */}
          <div className="space-y-4">
            <div className="bg-gray-800 rounded-xl p-6 text-center">
              <FiAward className="w-10 h-10 text-purple-400 mx-auto mb-2" />
              <p className="text-2xl font-bold text-white">Level {user?.level || 1}</p>
              <p className="text-sm text-gray-500">{user?.xp || 0} XP</p>
              <div className="w-full bg-gray-700 rounded-full h-2 mt-3">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${((user?.xp || 0) % 500) / 5}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-1">{500 - ((user?.xp || 0) % 500)} XP to next level</p>
            </div>

            {/* Badges */}
            {user?.badges?.length > 0 && (
              <div className="bg-gray-800 rounded-xl p-4">
                <h4 className="text-sm font-medium text-gray-300 mb-3">Badges</h4>
                <div className="flex flex-wrap gap-2">
                  {user.badges.map((badge, i) => (
                    <span key={i} className="bg-yellow-600/20 text-yellow-400 px-3 py-1 rounded-full text-xs">
                      {badge}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Streak */}
            <div className="bg-gray-800 rounded-xl p-4 flex items-center gap-3">
              <FiTarget className="w-8 h-8 text-orange-400" />
              <div>
                <p className="text-lg font-bold text-white">{user?.streak?.current || 0} Days</p>
                <p className="text-xs text-gray-500">Current Streak</p>
              </div>
            </div>
          </div>
        </div>

        {/* Resume Upload */}
        <ResumeUploader currentResume={user?.resumeUrl} />

        {/* Interview History */}
        <InterviewHistory sessions={sessions} />
      </div>
    </div>
  );
};

export default ProfilePage;
