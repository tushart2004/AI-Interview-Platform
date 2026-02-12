const User = require('../models/User');

// Get user profile
exports.getUserProfile = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findById(userId);

    if (!user) {
      return res.status(404).json({
        message: 'User not found',
        status: 'error',
      });
    }

    res.status(200).json({
      message: 'User profile fetched successfully',
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch user profile',
      status: 'error',
    });
  }
};

// Update user profile
exports.updateUserProfile = async (req, res) => {
  try {
    const userId = req.userId;
    const { name, targetRole, experience } = req.body;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        name: name || undefined,
        targetRole: targetRole || undefined,
        experience: experience || undefined,
      },
      { new: true, runValidators: true }
    );

    res.status(200).json({
      message: 'User profile updated successfully',
      status: 'success',
      data: {
        user,
      },
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      message: error.message || 'Failed to update user profile',
      status: 'error',
    });
  }
};

// Get user statistics
exports.getUserStats = async (req, res) => {
  try {
    const userId = req.userId;
    const Response = require('../models/Response');

    const user = await User.findById(userId);

    const responses = await Response.find({ userId, isEvaluated: true });

    const stats = {
      totalInterviews: user.totalInterviews,
      averageScore: user.averageScore,
      totalResponses: responses.length,
      evaluatedResponses: responses.filter((r) => r.isEvaluated).length,
    };

    res.status(200).json({
      message: 'User statistics fetched successfully',
      status: 'success',
      data: {
        stats,
      },
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch user statistics',
      status: 'error',
    });
  }
};
