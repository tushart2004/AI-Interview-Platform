import React from 'react';
import { FiGithub, FiHeart } from 'react-icons/fi';

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-400 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-white font-semibold mb-3">AI InterviewPrep</h3>
            <p className="text-sm">
              Practice interviews with AI-powered feedback, webcam monitoring,
              and adaptive difficulty. Built for job seekers.
            </p>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3">Features</h3>
            <ul className="text-sm space-y-1">
              <li>AI Interview Conductor</li>
              <li>Webcam Emotion Analysis</li>
              <li>Speech Recognition</li>
              <li>Adaptive Difficulty</li>
              <li>Coding Assessments</li>
            </ul>
          </div>
          <div>
            <h3 className="text-white font-semibold mb-3">Links</h3>
            <ul className="text-sm space-y-1">
              <li><a href="/dashboard" className="hover:text-white transition-colors">Dashboard</a></li>
              <li><a href="/interview/setup" className="hover:text-white transition-colors">Start Interview</a></li>
              <li><a href="/analytics" className="hover:text-white transition-colors">Analytics</a></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-6 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center text-sm">
          <p className="flex items-center gap-1">
            Made with <FiHeart className="text-red-400" /> for interview preparation
          </p>
          <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-1 hover:text-white mt-2 sm:mt-0">
            <FiGithub /> Source Code
          </a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
