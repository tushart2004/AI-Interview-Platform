const mongoose = require('mongoose');

const sessionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    title: {
      type: String,
      default: 'Interview Session',
    },

    // Session Configuration
    jobRole: { type: String, required: true },
    roundType: {
      type: String,
      enum: ['Technical', 'HR', 'Mixed', 'Behavioral', 'Coding', 'System Design', 'Managerial'],
      default: 'Mixed',
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert', 'Adaptive'],
      default: 'Adaptive',
    },
    simulationMode: {
      type: String,
      enum: ['Normal', 'Stress', 'Rapid-Fire', 'Panel', 'Company-Specific'],
      default: 'Normal',
    },
    companyStyle: { type: String, default: null }, // e.g., "Google", "Startup"

    // Multi-round support
    rounds: [
      {
        roundNumber: { type: Number, required: true },
        roundType: { type: String, required: true },
        questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
        responses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Response' }],
        roundScore: { type: Number, default: 0 },
        status: {
          type: String,
          enum: ['pending', 'in-progress', 'completed'],
          default: 'pending',
        },
      },
    ],

    // Flat question/response refs (for simple sessions)
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    responses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Response' }],

    // Scoring
    overallScore: { type: Number, min: 0, max: 100, default: 0 },
    knowledgeScore: { type: Number, min: 0, max: 100, default: 0 },
    communicationScore: { type: Number, min: 0, max: 100, default: 0 },
    confidenceScore: { type: Number, min: 0, max: 100, default: 0 },
    technicalScore: { type: Number, min: 0, max: 100, default: 0 },

    // Webcam / Emotion Data
    emotionSummary: {
      dominantEmotion: { type: String, default: null },
      confidenceLevel: { type: Number, default: 0 },
      engagementLevel: { type: Number, default: 0 },
      stressLevel: { type: Number, default: 0 },
      eyeContactPercentage: { type: Number, default: 0 },
    },

    // Speech Analysis Summary
    speechSummary: {
      averageFluency: { type: Number, default: 0 },
      fillerWordCount: { type: Number, default: 0 },
      averageSpeechSpeed: { type: Number, default: 0 }, // words per minute
      totalPauses: { type: Number, default: 0 },
      totalSpeakingTime: { type: Number, default: 0 }, // seconds
    },

    // Session State
    status: {
      type: String,
      enum: ['setup', 'started', 'in-progress', 'paused', 'completed', 'abandoned'],
      default: 'setup',
    },
    currentQuestionIndex: { type: Number, default: 0 },
    currentRound: { type: Number, default: 1 },

    // Timing
    maxDuration: { type: Number, default: 1800 }, // seconds (30 min default)
    timePerQuestion: { type: Number, default: 180 }, // seconds
    totalDuration: { type: Number, default: 0 },
    startedAt: { type: Date, default: null },
    completedAt: { type: Date, default: null },
    pausedAt: { type: Date, default: null },

    // Recording
    videoRecordingUrl: { type: String, default: null },
    isRecorded: { type: Boolean, default: false },

    // AI Feedback
    aiFeedback: {
      summary: { type: String, default: null },
      strengths: [{ type: String }],
      weaknesses: [{ type: String }],
      improvementTips: [{ type: String }],
      recommendedPracticeAreas: [{ type: String }],
      betterAnswerExamples: [
        {
          questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
          betterAnswer: String,
        },
      ],
      overallVerdict: { type: String, default: null }, // "Hire" / "No Hire" / "Strong Hire"
    },
  },
  { timestamps: true }
);

sessionSchema.index({ userId: 1, status: 1 });
sessionSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('Session', sessionSchema);
