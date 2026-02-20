const User = require('../models/User');
const Session = require('../models/Session');
const Response = require('../models/Response');
const ResumeParser = require('../services/resumeParser');
const fs = require('fs');

/**
 * Get user profile
 */
exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found', status: 'error' });
    }

    res.status(200).json({ status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user profile
 */
exports.updateProfile = async (req, res, next) => {
  try {
    const allowedFields = [
      'name', 'targetRole', 'experience', 'skills', 'bio',
      'preferredLanguage', 'interviewPreferences',
    ];

    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true,
      runValidators: true,
    });

    res.status(200).json({
      message: 'Profile updated',
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Upload resume
 */
exports.uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No resume file uploaded', status: 'error' });
    }

    const resumeUrl = `/uploads/resumes/${req.file.filename}`;

    // Read and parse resume text (for PDF/txt)
    let resumeText = '';
    try {
      if (req.file.mimetype === 'text/plain') {
        resumeText = fs.readFileSync(req.file.path, 'utf-8');
      }
      // For PDF parsing, you'd use a library like pdf-parse
    } catch (err) {
      console.error('Resume parsing error:', err.message);
    }

    const parsedResume = resumeText ? ResumeParser.parseResumeText(resumeText) : null;

    const updates = { resumeUrl };
    if (parsedResume) {
      updates.resumeText = parsedResume.rawText;
      if (parsedResume.skills.length > 0) {
        updates.skills = parsedResume.skills;
      }
    }

    const user = await User.findByIdAndUpdate(req.userId, updates, { new: true });

    res.status(200).json({
      message: 'Resume uploaded successfully',
      status: 'success',
      data: {
        resumeUrl,
        parsedSkills: parsedResume?.skills || [],
        user,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Update user skills
 */
exports.updateSkills = async (req, res, next) => {
  try {
    const { skills } = req.body;
    if (!Array.isArray(skills)) {
      return res.status(400).json({ message: 'Skills must be an array', status: 'error' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { skills: skills.map((s) => s.trim().toLowerCase()) },
      { new: true }
    );

    res.status(200).json({
      message: 'Skills updated',
      status: 'success',
      data: { skills: user.skills },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get user statistics & analytics
 */
exports.getStats = async (req, res, next) => {
  try {
    const userId = req.userId;
    const user = await User.findById(userId);

    const [totalSessions, completedSessions, responses] = await Promise.all([
      Session.countDocuments({ userId }),
      Session.countDocuments({ userId, status: 'completed' }),
      Response.find({ userId, isEvaluated: true }),
    ]);

    // Category breakdown
    const categoryScores = {};
    responses.forEach((r) => {
      const cat = r.questionId?.category || 'Unknown';
      if (!categoryScores[cat]) categoryScores[cat] = { total: 0, count: 0 };
      categoryScores[cat].total += r.score || 0;
      categoryScores[cat].count += 1;
    });

    const categoryBreakdown = Object.entries(categoryScores).map(([cat, data]) => ({
      category: cat,
      averageScore: Math.round(data.total / data.count),
      totalAttempts: data.count,
    }));

    // Performance over time (last 10 sessions)
    const recentSessions = await Session.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(10)
      .select('overallScore completedAt roundType');

    res.status(200).json({
      status: 'success',
      data: {
        stats: {
          totalInterviews: user.totalInterviews,
          totalSessions,
          completedSessions,
          averageScore: user.averageScore,
          totalResponses: responses.length,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          level: user.level,
          xp: user.xp,
          badges: user.badges,
          skillScores: user.skillScores,
        },
        categoryBreakdown,
        performanceTrend: recentSessions.reverse(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get interview history
 */
exports.getInterviewHistory = async (req, res, next) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const [sessions, total] = await Promise.all([
      Session.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .select('title jobRole roundType overallScore status startedAt completedAt totalDuration simulationMode'),
      Session.countDocuments({ userId: req.userId }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        sessions,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};
