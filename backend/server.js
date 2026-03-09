const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');
const connectDB = require('./config/database');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

const app = express();

// Connect to MongoDB (non-blocking)
console.log('⏳ Initializing MongoDB connection...');
connectDB().catch(err => {
  console.error('⚠️ MongoDB initialization queued - will retry');
});

// Create uploads directories
['uploads/resumes', 'uploads/profiles'].forEach((dir) => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
});

// --- Middleware ---
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Serve uploaded files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// --- API Routes ---
// Module 1: Authentication & Profile
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/userRoutes'));

// Module 2-8: Interview System
app.use('/api/interviews', require('./routes/interviewRoutes'));
app.use('/api/questions', require('./routes/questionRoutes'));
app.use('/api/responses', require('./routes/responseRoutes'));

// Module 11: Performance Analytics Dashboard
app.use('/api/analytics', require('./routes/analyticsRoutes'));

// Module 12: AI Feedback Generator
app.use('/api/feedback', require('./routes/feedbackRoutes'));

// Module 13: Recruiter / Mentor Panel
app.use('/api/recruiter', require('./routes/recruiterRoutes'));

// Module 15: Admin & System Control
app.use('/api/admin', require('./routes/adminRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    message: 'AI Interview Platform API is running',
    status: 'ok',
    version: '2.0.0',
    modules: [
      'Authentication & Profile',
      'Interview Conductor Agent',
      'Question Generation Agent',
      'Webcam & Video Monitoring',
      'Speech Recognition Agent',
      'Answer Evaluation Agent',
      'Emotion & Confidence Analysis',
      'Adaptive Difficulty Engine',
      'Coding Assessment',
      'Interview Session Manager',
      'Performance Analytics Dashboard',
      'AI Feedback Generator',
      'Recruiter / Mentor Panel',
      'Behavioral Simulation Mode',
      'Admin & System Control',
    ],
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found', status: 'error' });
});

// Global error handler
app.use(errorHandler);

// Start background question pre-fetcher
const { startBackgroundPreFetcher } = require('./services/questionPreFetcher');
startBackgroundPreFetcher(60);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`
╔══════════════════════════════════════════════════╗
║    AI Interview Preparation Platform - v2.0      ║
║    Server running on port ${PORT}                    ║
║    Modules: 15 Active                            ║
║    AI Agents: 6 Loaded                           ║
╚══════════════════════════════════════════════════╝
  `);
});

module.exports = app;
