import React from 'react';
import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  FiMic,
  FiCamera,
  FiCpu,
  FiBarChart2,
  FiTarget,
  FiArrowRight,
  FiShield,
  FiCode,
  FiMessageSquare,
  FiTrendingUp,
} from 'react-icons/fi';

const features = [
  { icon: FiCpu, title: 'AI Interview Conductor', desc: 'Virtual interviewer with natural conversation flow and role-specific questioning' },
  { icon: FiCamera, title: 'Webcam Monitoring', desc: 'Real-time emotion & confidence analysis via webcam during interviews' },
  { icon: FiMic, title: 'Speech Recognition', desc: 'Live speech-to-text with filler word detection and fluency scoring' },
  { icon: FiTarget, title: 'Adaptive Difficulty', desc: 'Questions automatically adjust based on your performance' },
  { icon: FiCode, title: 'Coding Assessments', desc: 'In-browser coding challenges with test case validation' },
  { icon: FiBarChart2, title: 'Analytics Dashboard', desc: 'Track progress, skill breakdown, and performance trends' },
  { icon: FiMessageSquare, title: 'AI Feedback', desc: 'Detailed reports with better answer suggestions and improvement plans' },
  { icon: FiTrendingUp, title: 'Gamification', desc: 'Earn XP, level up, unlock badges, and maintain practice streaks' },
  { icon: FiShield, title: 'Multiple Modes', desc: 'Normal, Stress, Rapid-Fire, Panel, and Company-Specific simulations' },
];

const HomePage = () => {
  const { isAuthenticated } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-600/10 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 pt-20 pb-32 text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-600/20 border border-blue-500/30 px-4 py-1.5 rounded-full text-sm text-blue-400 mb-6">
            <FiCpu className="w-4 h-4" />
            Powered by 6 AI Agents
          </div>
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Master Your{' '}
            <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Interview Skills
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
            Practice with an AI interviewer that watches your expressions, listens to your speech,
            evaluates your answers, and adapts difficulty in real-time.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            {isAuthenticated ? (
              <Link
                to="/interview/setup"
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl text-lg font-medium flex items-center gap-2 transition-all hover:shadow-lg hover:shadow-blue-500/20"
              >
                Start Interview <FiArrowRight />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl text-lg font-medium flex items-center gap-2 transition-all hover:shadow-lg hover:shadow-blue-500/20"
                >
                  Get Started Free <FiArrowRight />
                </Link>
                <Link
                  to="/login"
                  className="text-gray-300 hover:text-white px-6 py-3 text-lg transition-colors"
                >
                  Sign In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-center mb-4">15 Powerful Modules</h2>
        <p className="text-gray-500 text-center mb-12 max-w-xl mx-auto">
          A comprehensive AI-powered platform covering every aspect of interview preparation.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="bg-gray-800/50 border border-gray-700/50 rounded-xl p-6 hover:border-blue-500/30 hover:bg-gray-800 transition-all group"
            >
              <div className="w-12 h-12 bg-blue-600/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600/20 transition-colors">
                <Icon className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
              <p className="text-sm text-gray-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/20 rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to Ace Your Next Interview?</h2>
          <p className="text-gray-400 mb-8">
            Join thousands of job seekers who improved their interview skills with AI.
          </p>
          <Link
            to={isAuthenticated ? '/interview/setup' : '/register'}
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl text-lg font-medium inline-flex items-center gap-2 transition-all"
          >
            {isAuthenticated ? 'Start Practicing' : 'Create Free Account'} <FiArrowRight />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
