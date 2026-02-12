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
      enum: [
        'Technical',
        'Behavioral',
        'HR',
        'Problem Solving',
        'Communication',
        'Leadership',
      ],
      default: 'Technical',
    },
    jobRole: {
      type: String,
      enum: [
        'Software Engineer',
        'Frontend Developer',
        'Backend Developer',
        'Full Stack Developer',
        'Data Scientist',
        'DevOps Engineer',
        'Product Manager',
        'Other',
      ],
      default: 'Software Engineer',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard'],
      default: 'Medium',
    },
    expectedKeyPoints: [
      {
        type: String,
      },
    ],
    sampleAnswer: {
      type: String,
      default: null,
    },
    estimatedDuration: {
      type: Number, // in seconds
      default: 180,
    },
    generatedBy: {
      type: String,
      enum: ['ai', 'manual'],
      default: 'ai',
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
    updatedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', questionSchema);
