const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },
    answer: {
      type: String,
      required: [true, 'Answer is required'],
    },
    audioUrl: {
      type: String,
      default: null,
    },
    videoUrl: {
      type: String,
      default: null,
    },
    score: {
      type: Number,
      min: 0,
      max: 100,
      default: null,
    },
    feedback: {
      type: String,
      default: null,
    },
    evaluationDetails: {
      relevance: Number, // 0-100
      clarity: Number, // 0-100
      completeness: Number, // 0-100
      fluency: Number, // 0-100
      technicalAccuracy: Number, // 0-100
    },
    answerDuration: {
      type: Number, // in seconds
      default: null,
    },
    isEvaluated: {
      type: Boolean,
      default: false,
    },
    evaluatedAt: {
      type: Date,
      default: null,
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

module.exports = mongoose.model('Response', responseSchema);
