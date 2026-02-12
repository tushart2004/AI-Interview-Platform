const Response = require('../models/Response');
const Question = require('../models/Question');
const User = require('../models/User');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Submit answer
exports.submitAnswer = async (req, res) => {
  try {
    const { questionId, answer, answerDuration } = req.body;
    const userId = req.userId;

    if (!questionId || !answer) {
      return res.status(400).json({
        message: 'Please provide questionId and answer',
        status: 'error',
      });
    }

    const question = await Question.findById(questionId);
    if (!question) {
      return res.status(404).json({
        message: 'Question not found',
        status: 'error',
      });
    }

    // Create response document
    const response = new Response({
      userId,
      questionId,
      answer,
      answerDuration: answerDuration || 0,
    });

    await response.save();

    res.status(201).json({
      message: 'Answer submitted successfully',
      status: 'success',
      data: {
        response,
      },
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({
      message: error.message || 'Failed to submit answer',
      status: 'error',
    });
  }
};

// Evaluate answer using AI
exports.evaluateAnswer = async (req, res) => {
  try {
    const { responseId } = req.params;

    const response = await Response.findById(responseId)
      .populate('questionId')
      .populate('userId');

    if (!response) {
      return res.status(404).json({
        message: 'Response not found',
        status: 'error',
      });
    }

    // Prepare evaluation prompt
    const prompt = `Evaluate the following interview answer based on the question asked.

Question: ${response.questionId.description}

Expected Key Points: ${response.questionId.expectedKeyPoints.join(', ')}

User's Answer: ${response.answer}

Provide evaluation in JSON format:
{
  "relevance": 0-100,
  "clarity": 0-100,
  "completeness": 0-100,
  "fluency": 0-100,
  "technicalAccuracy": 0-100,
  "overallScore": 0-100,
  "feedback": "Detailed feedback on the answer",
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["area for improvement 1", "area for improvement 2"]
}`;

    const evaluation = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const evaluationData = JSON.parse(evaluation.choices[0].message.content);

    // Update response with evaluation
    response.score = evaluationData.overallScore;
    response.feedback = evaluationData.feedback;
    response.evaluationDetails = {
      relevance: evaluationData.relevance,
      clarity: evaluationData.clarity,
      completeness: evaluationData.completeness,
      fluency: evaluationData.fluency,
      technicalAccuracy: evaluationData.technicalAccuracy,
    };
    response.isEvaluated = true;
    response.evaluatedAt = new Date();

    await response.save();

    // Update user's average score
    const userResponses = await Response.find({ userId: response.userId });
    const totalScore = userResponses.reduce((sum, r) => sum + (r.score || 0), 0);
    const avgScore = Math.round(totalScore / userResponses.length);

    await User.findByIdAndUpdate(response.userId, {
      averageScore: avgScore,
      totalInterviews: userResponses.length,
    });

    res.status(200).json({
      message: 'Answer evaluated successfully',
      status: 'success',
      data: {
        response,
        evaluation: evaluationData,
      },
    });
  } catch (error) {
    console.error('Evaluate answer error:', error);
    res.status(500).json({
      message: error.message || 'Failed to evaluate answer',
      status: 'error',
    });
  }
};

// Get user responses
exports.getUserResponses = async (req, res) => {
  try {
    const { limit = 10, page = 1 } = req.query;
    const userId = req.userId;

    const skip = (page - 1) * limit;

    const responses = await Response.find({ userId })
      .populate('questionId')
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Response.countDocuments({ userId });

    res.status(200).json({
      message: 'Responses fetched successfully',
      status: 'success',
      data: {
        responses,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Get responses error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch responses',
      status: 'error',
    });
  }
};

// Get single response
exports.getResponse = async (req, res) => {
  try {
    const { id } = req.params;

    const response = await Response.findById(id)
      .populate('questionId')
      .populate('userId');

    if (!response) {
      return res.status(404).json({
        message: 'Response not found',
        status: 'error',
      });
    }

    res.status(200).json({
      message: 'Response fetched successfully',
      status: 'success',
      data: {
        response,
      },
    });
  } catch (error) {
    console.error('Get response error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch response',
      status: 'error',
    });
  }
};
