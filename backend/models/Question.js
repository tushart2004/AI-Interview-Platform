const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Question title is required'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Question description is required'],
    },
    category: {
      type: String,
      enum: ['Technical', 'Behavioral', 'HR', 'Situational', 'Coding Logic', 'System Design', 'Resume-Based', 'Leadership', 'Communication'],
      required: true,
      default: 'Technical',
    },
    jobRole: {
      type: String,
      enum: [
        'SDE', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
        'Data Analyst', 'Data Scientist', 'DevOps Engineer', 'HR',
        'Product Manager', 'QA Engineer', 'System Design', 'Other',
        'Mobile Developer', 'UI/UX Designer', 'System Architect', 'Cloud Engineer',
      ],
      default: 'SDE',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert'],
      default: 'Medium',
    },
    expectedKeyPoints: [{ type: String }],
    sampleAnswer: { type: String, default: null },
    hints: [{ type: String }],
    followUpQuestions: [{ type: String }],

    // For coding questions
    codingMeta: {
      language: { type: String },
      starterCode: { type: String },
      testCases: [
        {
          input: String,
          expectedOutput: String,
          isHidden: { type: Boolean, default: false },
        },
      ],
      timeLimit: { type: Number, default: 300 }, // seconds
      complexityExpected: { type: String }, // e.g. "O(n log n)"
    },

    // Metadata
    estimatedDuration: { type: Number, default: 120 }, // seconds
    generatedBy: { type: String, enum: ['ai', 'manual', 'resume-based'], default: 'ai' },
    tags: [{ type: String }],
    companySpecific: { type: String, default: null }, // e.g., "Google", "Amazon"
    timesAsked: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0 },

    // For adaptive difficulty
    difficultyScore: { type: Number, default: 50, min: 1, max: 100 },

    isActive: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

questionSchema.index({ category: 1, jobRole: 1, difficulty: 1 });
questionSchema.index({ tags: 1 });
questionSchema.index({ companySpecific: 1 });

module.exports = mongoose.model('Question', questionSchema);
