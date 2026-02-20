const FeedbackReport = require('../models/FeedbackReport');
const Session = require('../models/Session');

/**
 * Get feedback report for a session
 */
exports.getSessionFeedback = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const report = await FeedbackReport.findOne({ sessionId })
      .populate('betterAnswers.questionId', 'title description');

    if (!report) {
      return res.status(404).json({ message: 'Feedback report not found', status: 'error' });
    }

    res.status(200).json({ status: 'success', data: { report } });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all feedback reports for user
 */
exports.getUserFeedbacks = async (req, res, next) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const skip = (page - 1) * limit;

    const [reports, total] = await Promise.all([
      FeedbackReport.find({ userId: req.userId })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .populate('sessionId', 'title jobRole roundType completedAt'),
      FeedbackReport.countDocuments({ userId: req.userId }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        reports,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get latest improvement plan
 */
exports.getImprovementPlan = async (req, res, next) => {
  try {
    const report = await FeedbackReport.findOne({ userId: req.userId })
      .sort({ createdAt: -1 })
      .select('improvementPlan careerSuggestions overallRating verdict');

    if (!report) {
      return res.status(404).json({ message: 'No feedback reports yet', status: 'error' });
    }

    res.status(200).json({
      status: 'success',
      data: {
        plan: report.improvementPlan,
        career: report.careerSuggestions,
        lastRating: report.overallRating,
        verdict: report.verdict,
      },
    });
  } catch (error) {
    next(error);
  }
};
