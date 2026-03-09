import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { startInterview } from '../redux/interviewSlice';
import toast from 'react-hot-toast';
import {
  FiPlay,
  FiSettings,
  FiBriefcase,
  FiZap,
  FiClock,
  FiUsers,
  FiTarget,
} from 'react-icons/fi';

const JOB_ROLES = [
  'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
  'Data Scientist', 'DevOps Engineer', 'Mobile Developer',
  'Product Manager', 'UI/UX Designer', 'System Architect',
  'QA Engineer', 'Data Analyst', 'Cloud Engineer',
];

const SIMULATION_MODES = [
  { value: 'Normal', icon: FiPlay, desc: 'Standard interview pace with balanced questions' },
  { value: 'Stress', icon: FiZap, desc: 'High-pressure interview with challenging follow-ups' },
  { value: 'Rapid-Fire', icon: FiClock, desc: 'Quick questions with time constraints' },
  { value: 'Panel', icon: FiUsers, desc: 'Simulates a panel of interviewers' },
  { value: 'Company-Specific', icon: FiTarget, desc: 'Tailored to specific company patterns' },
];

const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard', 'Adaptive'];

const InterviewSetupPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.interview);
  const { user } = useSelector((state) => state.auth);

  const [config, setConfig] = useState({
    jobRole: user?.targetRole || 'Full Stack Developer',
    difficulty: 'Adaptive',
    simulationMode: 'Normal',
    totalRounds: 10,
    categories: [],
    companyName: '',
    useResume: !!user?.resumeUrl,
  });

  const categories = [
    'Technical', 'Behavioral', 'HR', 'Situational',
    'Coding Logic', 'System Design', 'Resume Based',
    'Leadership', 'Communication',
  ];

  const toggleCategory = (cat) => {
    setConfig((prev) => ({
      ...prev,
      categories: prev.categories.includes(cat)
        ? prev.categories.filter((c) => c !== cat)
        : [...prev.categories, cat],
    }));
  };

  const handleStart = async () => {
    try {
      const payload = {
        jobRole: config.jobRole,
        difficulty: config.difficulty,
        simulationMode: config.simulationMode,
        numQuestions: config.totalRounds,
        companyStyle: config.companyName || null,
        useResume: config.useResume,
      };
      if (config.categories.length > 0) {
        payload.roundType = config.categories.length === 1 ? config.categories[0] : 'Mixed';
      }
      const result = await dispatch(startInterview(payload)).unwrap();
      navigate(`/interview/${result.session._id}`);
    } catch (err) {
      toast.error(typeof err === 'string' ? err : err?.message || 'Failed to start interview');
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Interview Setup</h1>
          <p className="text-gray-500">Configure your practice session</p>
        </div>

        <div className="bg-gray-800 rounded-2xl p-8 space-y-8">
          {/* Job Role */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <FiBriefcase className="text-blue-400" /> Target Job Role
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {JOB_ROLES.map((role) => (
                <button
                  key={role}
                  onClick={() => setConfig({ ...config, jobRole: role })}
                  className={`px-3 py-2 rounded-lg text-sm transition-all ${
                    config.jobRole === role
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Simulation Mode */}
          <div>
            <label className="flex items-center gap-2 text-sm font-medium text-gray-300 mb-3">
              <FiSettings className="text-purple-400" /> Simulation Mode
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {SIMULATION_MODES.map(({ value, icon: Icon, desc }) => (
                <button
                  key={value}
                  onClick={() => setConfig({ ...config, simulationMode: value })}
                  className={`flex items-start gap-3 p-4 rounded-xl text-left transition-all ${
                    config.simulationMode === value
                      ? 'bg-purple-600/20 border border-purple-500'
                      : 'bg-gray-700/50 border border-transparent hover:border-gray-600'
                  }`}
                >
                  <Icon className={`w-5 h-5 mt-0.5 ${config.simulationMode === value ? 'text-purple-400' : 'text-gray-500'}`} />
                  <div>
                    <p className="text-sm font-medium text-white">{value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Company name for Company Specific mode */}
          {config.simulationMode === 'Company-Specific' && (
            <div>
              <label className="block text-sm text-gray-400 mb-2">Company Name</label>
              <input
                value={config.companyName}
                onChange={(e) => setConfig({ ...config, companyName: e.target.value })}
                placeholder="e.g., Google, Amazon, Microsoft..."
                className="w-full bg-gray-900 text-white px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
              />
            </div>
          )}

          {/* Difficulty */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Difficulty Level</label>
            <div className="flex gap-2">
              {DIFFICULTY_LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  onClick={() => setConfig({ ...config, difficulty: lvl })}
                  className={`flex-1 py-2 rounded-lg text-sm transition-all ${
                    config.difficulty === lvl
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {/* Question Categories */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">
              Question Categories
              <span className="text-gray-500 font-normal"> (leave empty for all)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs transition-all ${
                    config.categories.includes(cat)
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-700 text-gray-400 hover:bg-gray-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Number of rounds */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              Number of Questions: <span className="text-blue-400">{config.totalRounds}</span>
            </label>
            <input
              type="range"
              min="5"
              max="25"
              value={config.totalRounds}
              onChange={(e) => setConfig({ ...config, totalRounds: parseInt(e.target.value) })}
              className="w-full accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-600">
              <span>5</span>
              <span>25</span>
            </div>
          </div>

          {/* Resume toggle */}
          {user?.resumeUrl && (
            <div className="flex items-center justify-between bg-gray-700/50 rounded-lg p-4">
              <div>
                <p className="text-sm text-white">Use Resume for Questions</p>
                <p className="text-xs text-gray-500">Generate personalized questions from your resume</p>
              </div>
              <button
                onClick={() => setConfig({ ...config, useResume: !config.useResume })}
                className={`w-12 h-6 rounded-full transition-colors ${
                  config.useResume ? 'bg-blue-600' : 'bg-gray-600'
                }`}
              >
                <div className={`w-5 h-5 bg-white rounded-full transition-transform ${
                  config.useResume ? 'translate-x-6' : 'translate-x-0.5'
                }`}></div>
              </button>
            </div>
          )}

          {/* Start Button */}
          <button
            onClick={handleStart}
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 text-white py-3.5 rounded-xl text-lg font-medium flex items-center justify-center gap-3 transition-all"
          >
            {loading ? (
              <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <FiPlay className="w-5 h-5" />
                Start Interview
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default InterviewSetupPage;
