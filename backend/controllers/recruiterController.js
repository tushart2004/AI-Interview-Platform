const User = require('../models/User');
const Session = require('../models/Session');
const Response = require('../models/Response');
const FeedbackReport = require('../models/FeedbackReport');

/**
 * Recruiter/Mentor: View candidates list
 */
exports.getCandidates = async (req, res, next) => {
  try {
    const { targetRole, minScore, limit = 20, page = 1 } = req.query;
    const filter = { role: 'user', totalInterviews: { $gte: 1 } };
    if (targetRole) filter.targetRole = targetRole;
    if (minScore) filter.averageScore = { $gte: parseInt(minScore) };

    const skip = (page - 1) * limit;
    const [candidates, total] = await Promise.all([
      User.find(filter)
        .select('name email targetRole experience averageScore totalInterviews skills level currentStreak')
        .sort({ averageScore: -1 })
        .limit(parseInt(limit))
        .skip(skip),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        candidates,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * View candidate analytics
 */
exports.getCandidateAnalytics = async (req, res, next) => {
  try {
    const { candidateId } = req.params;
    const [user, sessions, reports] = await Promise.all([
      User.findById(candidateId).select('-password'),
      Session.find({ userId: candidateId, status: 'completed' })
        .sort({ completedAt: -1 })
        .limit(10)
        .select('title jobRole roundType overallScore completedAt totalDuration'),
      FeedbackReport.find({ userId: candidateId })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('overallRating verdict scores summary'),
    ]);

    if (!user) {
      return res.status(404).json({ message: 'Candidate not found', status: 'error' });
    }

    res.status(200).json({
      status: 'success',
      data: { candidate: user, recentSessions: sessions, recentReports: reports },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Compare candidates
 */
exports.compareCandidates = async (req, res, next) => {
  try {
    const { candidateIds } = req.body; // array of user IDs
    if (!candidateIds || candidateIds.length < 2) {
      return res.status(400).json({ message: 'Provide at least 2 candidate IDs', status: 'error' });
    }

    const candidates = await User.find({ _id: { $in: candidateIds } })
      .select('name targetRole averageScore totalInterviews skillScores level experience');

    res.status(200).json({
      status: 'success',
      data: { comparison: candidates },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Review recorded session
 */
exports.reviewSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId)
      .populate('questions')
      .populate('responses')
      .populate('userId', 'name email targetRole');

    if (!session) {
      return res.status(404).json({ message: 'Session not found', status: 'error' });
    }

    const report = await FeedbackReport.findOne({ sessionId: session._id });

    res.status(200).json({
      status: 'success',
      data: { session, feedbackReport: report },
    });
  } catch (error) {
    next(error);
  }
};
