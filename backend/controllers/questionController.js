const Question = require('../models/Question');
const { OpenAI } = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Get all questions by filter
exports.getQuestions = async (req, res) => {
  try {
    const { jobRole, category, difficulty, limit = 10, page = 1 } = req.query;

    let filter = {};
    if (jobRole) filter.jobRole = jobRole;
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;

    const skip = (page - 1) * limit;

    const questions = await Question.find(filter)
      .limit(parseInt(limit))
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Question.countDocuments(filter);

    res.status(200).json({
      message: 'Questions fetched successfully',
      status: 'success',
      data: {
        questions,
        pagination: {
          total,
          page: parseInt(page),
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    console.error('Get questions error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch questions',
      status: 'error',
    });
  }
};

// Get single question
exports.getQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    const question = await Question.findById(id);

    if (!question) {
      return res.status(404).json({
        message: 'Question not found',
        status: 'error',
      });
    }

    res.status(200).json({
      message: 'Question fetched successfully',
      status: 'success',
      data: {
        question,
      },
    });
  } catch (error) {
    console.error('Get question error:', error);
    res.status(500).json({
      message: error.message || 'Failed to fetch question',
      status: 'error',
    });
  }
};

// Generate question using AI
exports.generateQuestion = async (req, res) => {
  try {
    const { jobRole, category, difficulty } = req.body;

    if (!jobRole || !category) {
      return res.status(400).json({
        message: 'Please provide jobRole and category',
        status: 'error',
      });
    }

    // Call OpenAI API to generate question
    const prompt = `Generate a ${difficulty || 'Medium'} difficulty interview question for a ${jobRole} position in the ${category} category. 
    
    Provide response in JSON format:
    {
      "title": "Question title",
      "description": "Detailed question description",
      "expectedKeyPoints": ["key point 1", "key point 2", "key point 3"],
      "sampleAnswer": "A sample answer to this question"
    }`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
    });

    const aiResponse = JSON.parse(response.choices[0].message.content);

    // Save question to database
    const question = new Question({
      title: aiResponse.title,
      description: aiResponse.description,
      category,
      jobRole,
      difficulty: difficulty || 'Medium',
      expectedKeyPoints: aiResponse.expectedKeyPoints,
      sampleAnswer: aiResponse.sampleAnswer,
      generatedBy: 'ai',
    });

    await question.save();

    res.status(201).json({
      message: 'Question generated successfully',
      status: 'success',
      data: {
        question,
      },
    });
  } catch (error) {
    console.error('Generate question error:', error);
    res.status(500).json({
      message: error.message || 'Failed to generate question',
      status: 'error',
    });
  }
};

// Create question manually
exports.createQuestion = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      jobRole,
      difficulty,
      expectedKeyPoints,
      sampleAnswer,
    } = req.body;

    const question = new Question({
      title,
      description,
      category,
      jobRole,
      difficulty,
      expectedKeyPoints,
      sampleAnswer,
      generatedBy: 'manual',
    });

    await question.save();

    res.status(201).json({
      message: 'Question created successfully',
      status: 'success',
      data: {
        question,
      },
    });
  } catch (error) {
    console.error('Create question error:', error);
    res.status(500).json({
      message: error.message || 'Failed to create question',
      status: 'error',
    });
  }
};

// Delete question
exports.deleteQuestion = async (req, res) => {
  try {
    const { id } = req.params;

    await Question.findByIdAndDelete(id);

    res.status(200).json({
      message: 'Question deleted successfully',
      status: 'success',
    });
  } catch (error) {
    console.error('Delete question error:', error);
    res.status(500).json({
      message: error.message || 'Failed to delete question',
      status: 'error',
    });
  }
};
