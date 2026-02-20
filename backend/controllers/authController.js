const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * Register new user
 */
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, targetRole, experience, skills } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required', status: 'error' });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered', status: 'error' });
    }

    const user = new User({
      name,
      email,
      password,
      targetRole: targetRole || 'SDE',
      experience: experience || 'Fresher',
      skills: skills || [],
    });

    await user.save();
    const token = generateToken(user._id, user.role);

    res.status(201).json({
      message: 'Registration successful',
      status: 'success',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          targetRole: user.targetRole,
          experience: user.experience,
          skills: user.skills,
          level: user.level,
          xp: user.xp,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required', status: 'error' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials', status: 'error' });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials', status: 'error' });
    }

    const token = generateToken(user._id, user.role);

    res.status(200).json({
      message: 'Login successful',
      status: 'success',
      data: {
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          targetRole: user.targetRole,
          experience: user.experience,
          skills: user.skills,
          level: user.level,
          xp: user.xp,
          averageScore: user.averageScore,
          totalInterviews: user.totalInterviews,
          badges: user.badges,
          currentStreak: user.currentStreak,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user
 */
exports.getCurrentUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found', status: 'error' });
    }

    res.status(200).json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout
 */
exports.logout = (req, res) => {
  res.status(200).json({ message: 'Logged out successfully', status: 'success' });
};
