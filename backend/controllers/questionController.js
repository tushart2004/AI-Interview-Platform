const Question = require('../models/Question');
const QuestionBank = require('../models/QuestionBank');
const QuestionGenerationAgent = require('../services/agents/questionGenerationAgent');

const questionAgent = new QuestionGenerationAgent();

/**
 * Get question pool count (how many pre-fetched questions exist)
 */
exports.getQuestionPoolCount = async (req, res, next) => {
  try {
    const total = await Question.countDocuments({ isActive: true });
    const byRole = await Question.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: { jobRole: '$jobRole', category: '$category' }, count: { $sum: 1 } } },
      { $sort: { '_id.jobRole': 1, '_id.category': 1 } },
    ]);
    res.status(200).json({
      status: 'success',
      data: { total, breakdown: byRole },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get questions with filters
 */
exports.getQuestions = async (req, res, next) => {
  try {
    const { jobRole, category, difficulty, tags, company, limit = 10, page = 1 } = req.query;
    const filter = { isActive: true };
    if (jobRole) filter.jobRole = jobRole;
    if (category) filter.category = category;
    if (difficulty) filter.difficulty = difficulty;
    if (tags) filter.tags = { $in: tags.split(',') };
    if (company) filter.companySpecific = company;

    const skip = (page - 1) * limit;
    const [questions, total] = await Promise.all([
      Question.find(filter).limit(parseInt(limit)).skip(skip).sort({ createdAt: -1 }),
      Question.countDocuments(filter),
    ]);

    res.status(200).json({
      status: 'success',
      data: {
        questions,
        pagination: { total, page: parseInt(page), pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Get single question by ID
 */
exports.getQuestion = async (req, res, next) => {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return res.status(404).json({ message: 'Question not found', status: 'error' });
    }
    question.timesAsked += 1;
    await question.save();
    res.status(200).json({ status: 'success', data: { question } });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate AI question
 */
exports.generateQuestion = async (req, res, next) => {
  try {
    const { jobRole, category, difficulty, companyStyle, skills } = req.body;
    if (!jobRole || !category) {
      return res.status(400).json({ message: 'jobRole and category are required', status: 'error' });
    }

    const question = await questionAgent.generateSingleQuestion({
      jobRole,
      category,
      difficulty: difficulty || 'Medium',
      companyStyle,
      skills,
      resumeText: req.user?.resumeText,
    });

    res.status(201).json({ message: 'Question generated', status: 'success', data: { question } });
  } catch (error) {
    next(error);
  }
};

/**
 * Generate resume-based questions
 */
exports.generateResumeQuestions = async (req, res, next) => {
  try {
    const { jobRole, count = 5 } = req.body;
    const user = req.user;

    if (!user.resumeText) {
      return res.status(400).json({ message: 'Please upload your resume first', status: 'error' });
    }

    const questions = await questionAgent.generateResumeQuestions(user.resumeText, jobRole || user.targetRole, count);

    res.status(201).json({
      message: `${questions.length} resume-based questions generated`,
      status: 'success',
      data: { questions },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Create question manually (admin)
 */
exports.createQuestion = async (req, res, next) => {
  try {
    const question = new Question({
      ...req.body,
      generatedBy: 'manual',
      createdBy: req.userId,
    });
    await question.save();
    res.status(201).json({ message: 'Question created', status: 'success', data: { question } });
  } catch (error) {
    next(error);
  }
};

/**
 * Update question (admin)
 */
exports.updateQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return res.status(404).json({ message: 'Question not found', status: 'error' });
    }
    res.status(200).json({ message: 'Question updated', status: 'success', data: { question } });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete question (admin)
 */
exports.deleteQuestion = async (req, res, next) => {
  try {
    await Question.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Question deleted', status: 'success' });
  } catch (error) {
    next(error);
  }
};

// --- Question Bank Management ---

/**
 * Get question banks
 */
exports.getQuestionBanks = async (req, res, next) => {
  try {
    const banks = await QuestionBank.find({ isActive: true })
      .populate('createdBy', 'name')
      .sort({ usageCount: -1 });

    res.status(200).json({ status: 'success', data: { banks } });
  } catch (error) {
    next(error);
  }
};

/**
 * Create question bank (admin)
 */
exports.createQuestionBank = async (req, res, next) => {
  try {
    const bank = new QuestionBank({
      ...req.body,
      createdBy: req.userId,
    });
    await bank.save();
    res.status(201).json({ message: 'Question bank created', status: 'success', data: { bank } });
  } catch (error) {
    next(error);
  }
};
