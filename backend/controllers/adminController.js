const User = require('../models/User');
const Question = require('../models/Question');
const QuestionBank = require('../models/QuestionBank');
const Session = require('../models/Session');

/**
 * Admin: Get platform statistics
 */
exports.getPlatformStats = async (req, res, next) => {
  try {
    const [totalUsers, totalQuestions, totalSessions, activeUsers] = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      Session.countDocuments(),
      User.countDocuments({ lastInterviewDate: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } }),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        totalUsers,
        totalQuestions,
        totalSessions,
        activeUsers,
        completedSessions: await Session.countDocuments({ status: 'completed' }),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Manage users
 */
exports.getUsers = async (req, res, next) => {
  try {
    const { role, limit = 20, page = 1, search } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('name email role targetRole isActive totalInterviews averageScore createdAt')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .skip(skip),
      User.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        users,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Update user role/status
 */
exports.updateUser = async (req, res, next) => {
  try {
    const { role, isActive } = req.body;
    const updates = {};
    if (role) updates.role = role;
    if (isActive !== undefined) updates.isActive = isActive;

    const user = await User.findByIdAndUpdate(req.params.userId, updates, { new: true })
      .select('name email role isActive');

    if (!user) {
      return res.status(404).json({ message: 'User not found', status: 'error' });
    }

    res.status(200).json({ message: 'User updated', status: 'success', data: { user } });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Get all question banks
 */
exports.getQuestionBanks = async (req, res, next) => {
  try {
    const banks = await QuestionBank.find()
      .populate('createdBy', 'name')
      .populate('questions', 'title category difficulty');

    res.status(200).json({ status: 'success', data: { banks } });
  } catch (error) {
    next(error);
  }
};

/**
 * Admin: Manage AI model prompts (returns current config)
 */
exports.getAIConfig = async (req, res, next) => {
  try {
    res.status(200).json({
      status: 'success',
      data: {
        model: process.env.AI_MODEL || 'gpt-3.5-turbo',
        maxTokens: 2000,
        temperature: 0.7,
      },
    });
  } catch (error) {
    next(error);
  }
};
