const Response = require('../models/Response');
const Question = require('../models/Question');

/**
 * Get user's responses
 */
exports.getUserResponses = async (req, res, next) => {
  try {
    const { sessionId, limit = 10, page = 1 } = req.query;
    const filter = { userId: req.userId };
    if (sessionId) filter.sessionId = sessionId;

    const skip = (page - 1) * limit;
    const [responses, total] = await Promise.all([
      Response.find(filter)
        .populate('questionId', 'title category difficulty')
        .limit(parseInt(limit))
        .skip(skip)
        .sort({ createdAt: -1 }),
      Response.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        responses,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single response details
 */
exports.getResponse = async (req, res, next) => {
  try {
    const response = await Response.findById(req.params.id)
      .populate('questionId')
      .populate('sessionId', 'title jobRole roundType');

    if (!response) {
      return res.status(404).json({ message: 'Response not found', status: 'error' });
    }

    res.status(200).json({ status: 'success', data: { response } });
  } catch (error) {
    next(error);
  }
};

/**
 * Get all responses for a session
 */
exports.getSessionResponses = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const responses = await Response.find({ sessionId })
      .populate('questionId', 'title description category difficulty expectedKeyPoints sampleAnswer')
      .sort({ createdAt: 1 });

    res.status(200).json({
      status: 'success',
      data: { responses },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get response analytics for a session
 */
exports.getSessionResponseAnalytics = async (req, res, next) => {
  try {
    const { sessionId } = req.params;
    const responses = await Response.find({ sessionId, isEvaluated: true })
      .populate('questionId', 'title category difficulty');

    const analytics = {
      totalResponses: responses.length,
      averageScore: 0,
      categoryBreakdown: {},
      communicationMetrics: {
        averageFluency: 0,
        totalFillers: 0,
        averageSpeechSpeed: 0,
      },
      emotionMetrics: {
        averageConfidence: 0,
        averageEngagement: 0,
        averageStress: 0,
      },
      responses: responses.map((r) => ({
        question: r.questionId?.title,
        category: r.questionId?.category,
        score: r.score,
        evaluation: r.evaluationDetails,
        communication: r.communicationScores,
        emotion: r.emotionData,
      })),
    };

    if (responses.length > 0) {
      const avg = (arr) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);

      analytics.averageScore = avg(responses.map((r) => r.score || 0));
      analytics.communicationMetrics = {
        averageFluency: avg(responses.map((r) => r.communicationScores?.fluency || 0)),
        totalFillers: responses.reduce((sum, r) => sum + (r.communicationScores?.fillerWordCount || 0), 0),
        averageSpeechSpeed: avg(responses.map((r) => r.communicationScores?.speechSpeed || 0)),
      };
      analytics.emotionMetrics = {
        averageConfidence: avg(responses.map((r) => r.emotionData?.confidence || 0)),
        averageEngagement: avg(responses.map((r) => r.emotionData?.engagement || 0)),
        averageStress: avg(responses.map((r) => r.emotionData?.stress || 0)),
      };

      // Category breakdown
      responses.forEach((r) => {
        const cat = r.questionId?.category || 'Unknown';
        if (!analytics.categoryBreakdown[cat]) {
          analytics.categoryBreakdown[cat] = { scores: [], count: 0 };
        }
        analytics.categoryBreakdown[cat].scores.push(r.score || 0);
        analytics.categoryBreakdown[cat].count += 1;
      });

      for (const [cat, data] of Object.entries(analytics.categoryBreakdown)) {
        analytics.categoryBreakdown[cat].averageScore = avg(data.scores);
      }
    }

    res.status(200).json({ status: 'success', data: { analytics } });
  } catch (error) {
    next(error);
  }
};
