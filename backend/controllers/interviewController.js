const orchestrator = require('../services/agents/orchestrator');
const Session = require('../models/Session');

/**
 * Start a new interview session
 */
exports.startSession = async (req, res, next) => {
  try {
    const config = req.body;
    const result = await orchestrator.initializeSession(req.userId, config);

    res.status(201).json({
      message: 'Interview session started',
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Submit an answer during an active session
 */
exports.submitAnswer = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const { questionId, answerText, answerTranscript, audioDuration, emotionSnapshots, speechMetrics, codeAnswer } = req.body;

    if (!questionId) {
      return res.status(400).json({ message: 'questionId is required', status: 'error' });
    }

    const session = await Session.findById(sessionId);
    if (!session || session.userId.toString() !== req.userId) {
      return res.status(404).json({ message: 'Session not found', status: 'error' });
    }

    const result = await orchestrator.processAnswer(sessionId, questionId, {
      answerText,
      answerTranscript,
      audioDuration,
      emotionSnapshots,
      speechMetrics,
      codeAnswer,
    });

    res.status(200).json({
      message: 'Answer processed',
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Complete an interview session
 */
exports.completeSession = async (req, res, next) => {
  try {
    const { sessionId } = req.params;

    const session = await Session.findById(sessionId);
    if (!session || session.userId.toString() !== req.userId) {
      return res.status(404).json({ message: 'Session not found', status: 'error' });
    }

    const result = await orchestrator.completeSession(sessionId);

    res.status(200).json({
      message: 'Interview completed',
      status: 'success',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get session details
 */
exports.getSession = async (req, res, next) => {
  try {
    const session = await Session.findById(req.params.sessionId)
      .populate('questions')
      .populate('responses');

    if (!session) {
      return res.status(404).json({ message: 'Session not found', status: 'error' });
    }

    // Only owner or recruiter/admin can view
    if (session.userId.toString() !== req.userId && !['admin', 'recruiter', 'mentor'].includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied', status: 'error' });
    }

    res.status(200).json({ status: 'success', data: { session } });
  } catch (error) {
    next(error);
  }
};

/**
 * Pause a session
 */
exports.pauseSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.userId, status: 'in-progress' },
      { status: 'paused', pausedAt: new Date() },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Active session not found', status: 'error' });
    }

    res.status(200).json({ message: 'Session paused', status: 'success', data: { session } });
  } catch (error) {
    next(error);
  }
};

/**
 * Resume a paused session
 */
exports.resumeSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.userId, status: 'paused' },
      { status: 'in-progress', pausedAt: null },
      { new: true }
    ).populate('questions');

    if (!session) {
      return res.status(404).json({ message: 'Paused session not found', status: 'error' });
    }

    const currentQuestion = session.questions[session.currentQuestionIndex];

    res.status(200).json({
      message: 'Session resumed',
      status: 'success',
      data: { session, currentQuestion },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Abandon a session
 */
exports.abandonSession = async (req, res, next) => {
  try {
    const session = await Session.findOneAndUpdate(
      { _id: req.params.sessionId, userId: req.userId, status: { $in: ['started', 'in-progress', 'paused'] } },
      { status: 'abandoned', completedAt: new Date() },
      { new: true }
    );

    if (!session) {
      return res.status(404).json({ message: 'Active session not found', status: 'error' });
    }

    res.status(200).json({ message: 'Session abandoned', status: 'success' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all user sessions
 */
exports.getUserSessions = async (req, res, next) => {
  try {
    const { limit = 10, page = 1, status } = req.query;
    const skip = (page - 1) * limit;

    const filter = { userId: req.userId };
    if (status) filter.status = status;

    const [sessions, total] = await Promise.all([
      Session.find(filter)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip)
        .select('title jobRole roundType overallScore status startedAt completedAt simulationMode totalDuration'),
      Session.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        sessions,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};
