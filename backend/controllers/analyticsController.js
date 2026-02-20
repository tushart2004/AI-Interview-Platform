const Session = require('../models/Session');
const Response = require('../models/Response');
const User = require('../models/User');
const FeedbackReport = require('../models/FeedbackReport');

/**
 * Get comprehensive analytics dashboard data
 */
exports.getDashboardAnalytics = async (req, res, next) => {
  try {
    const userId = req.userId;

    // Overall stats
    const [
      totalSessions,
      completedSessions,
      totalResponses,
      user,
    ] = await Promise.all([
      Session.countDocuments({ userId }),
      Session.countDocuments({ userId, status: 'completed' }),
      Response.countDocuments({ userId }),
      User.findById(userId),
    ]);

    // Performance trend (last 20 sessions)
    const sessionTrend = await Session.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(20)
      .select('overallScore knowledgeScore communicationScore confidenceScore technicalScore completedAt roundType jobRole');

    // Skill breakdown
    const responses = await Response.find({ userId, isEvaluated: true })
      .populate('questionId', 'category difficulty');

    const skillBreakdown = {};
    responses.forEach((r) => {
      const cat = r.questionId?.category || 'Unknown';
      if (!skillBreakdown[cat]) skillBreakdown[cat] = { scores: [], count: 0 };
      skillBreakdown[cat].scores.push(r.score || 0);
      skillBreakdown[cat].count += 1;
    });

    const categoryPerformance = Object.entries(skillBreakdown).map(([cat, data]) => ({
      category: cat,
      averageScore: Math.round(data.scores.reduce((a, b) => a + b, 0) / data.scores.length),
      totalAttempts: data.count,
      trend: data.scores.slice(-5),
    }));

    // Weak areas (categories below 60%)
    const weakAreas = categoryPerformance
      .filter((c) => c.averageScore < 60)
      .sort((a, b) => a.averageScore - b.averageScore);

    // Confidence trend from sessions
    const confidenceTrend = await Session.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(15)
      .select('confidenceScore completedAt emotionSummary');

    // Communication improvement tracking
    const commTrend = await Session.find({ userId, status: 'completed' })
      .sort({ completedAt: -1 })
      .limit(15)
      .select('communicationScore speechSummary completedAt');

    res.status(200).json({
      status: 'success',
      data: {
        overview: {
          totalSessions,
          completedSessions,
          totalResponses,
          averageScore: user.averageScore,
          currentStreak: user.currentStreak,
          longestStreak: user.longestStreak,
          level: user.level,
          xp: user.xp,
          badges: user.badges,
          skillScores: user.skillScores,
        },
        performanceTrend: sessionTrend.reverse(),
        categoryPerformance,
        weakAreas,
        confidenceTrend: confidenceTrend.reverse(),
        communicationTrend: commTrend.reverse(),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get improvement suggestions based on analytics
 */
exports.getImprovementSuggestions = async (req, res, next) => {
  try {
    const userId = req.userId;
    const reports = await FeedbackReport.find({ userId })
      .sort({ createdAt: -1 })
      .limit(5);

    // Aggregate all recommendations
    const allTips = [];
    const allPracticeAreas = [];
    const allSkillGaps = [];

    reports.forEach((r) => {
      allTips.push(...(r.improvementTips || []));
      allPracticeAreas.push(...(r.recommendedPracticeAreas || []));
      allSkillGaps.push(...(r.careerSuggestions?.skillGaps || []));
    });

    // Deduplicate and prioritize
    const uniqueAreas = [...new Set(allPracticeAreas)];
    const uniqueGaps = [...new Set(allSkillGaps)];

    res.status(200).json({
      status: 'success',
      data: {
        improvementTips: allTips.slice(0, 10),
        recommendedPracticeAreas: uniqueAreas,
        skillGaps: uniqueGaps,
        latestPlan: reports[0]?.improvementPlan || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get peer comparison (anonymized)
 */
exports.getPeerComparison = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);

    // Get percentile ranking
    const higherScoreCount = await User.countDocuments({
      averageScore: { $gt: user.averageScore },
      totalInterviews: { $gte: 1 },
    });
    const totalUsersWithInterviews = await User.countDocuments({ totalInterviews: { $gte: 1 } });

    const percentile = totalUsersWithInterviews > 0
      ? Math.round(((totalUsersWithInterviews - higherScoreCount) / totalUsersWithInterviews) * 100)
      : 50;

    // Average stats for same target role
    const roleUsers = await User.find({
      targetRole: user.targetRole,
      totalInterviews: { $gte: 1 },
    }).select('averageScore totalInterviews skillScores');

    const roleAvg = roleUsers.length > 0
      ? Math.round(roleUsers.reduce((s, u) => s + u.averageScore, 0) / roleUsers.length)
      : 0;

    res.status(200).json({
      status: 'success',
      data: {
        percentile,
        totalPeers: totalUsersWithInterviews,
        yourScore: user.averageScore,
        roleAverageScore: roleAvg,
        rolePeers: roleUsers.length,
      },
    });
  } catch (error) {
    next(error);
  }
};
