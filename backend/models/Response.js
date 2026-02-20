const mongoose = require('mongoose');

const responseSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    sessionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Session',
      required: true,
    },
    questionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Question',
      required: true,
    },

    // Answer Content
    answerText: { type: String, default: '' },
    answerTranscript: { type: String, default: '' }, // from speech-to-text
    codeAnswer: { type: String, default: null }, // for coding questions
    audioUrl: { type: String, default: null },
    videoUrl: { type: String, default: null },

    // Duration
    answerDuration: { type: Number, default: 0 }, // seconds
    thinkingTime: { type: Number, default: 0 }, // time before starting to answer

    // Evaluation Scores
    score: { type: Number, min: 0, max: 100, default: null },
    evaluationDetails: {
      relevance: { type: Number, min: 0, max: 100, default: 0 },
      clarity: { type: Number, min: 0, max: 100, default: 0 },
      completeness: { type: Number, min: 0, max: 100, default: 0 },
      technicalAccuracy: { type: Number, min: 0, max: 100, default: 0 },
      structuredThinking: { type: Number, min: 0, max: 100, default: 0 },
      depth: { type: Number, min: 0, max: 100, default: 0 },
    },

    // Communication Scores
    communicationScores: {
      fluency: { type: Number, min: 0, max: 100, default: 0 },
      fillerWordCount: { type: Number, default: 0 },
      fillerWords: [{ type: String }], // actual filler words detected
      speechSpeed: { type: Number, default: 0 }, // WPM
      pauseCount: { type: Number, default: 0 },
      clarity: { type: Number, min: 0, max: 100, default: 0 },
    },

    // Emotion Data (from webcam during this answer)
    emotionData: {
      dominantEmotion: { type: String, default: null },
      confidence: { type: Number, min: 0, max: 100, default: 0 },
      engagement: { type: Number, min: 0, max: 100, default: 0 },
      stress: { type: Number, min: 0, max: 100, default: 0 },
      eyeContact: { type: Number, min: 0, max: 100, default: 0 },
      emotionTimeline: [
        {
          timestamp: Number,
          emotion: String,
          confidence: Number,
        },
      ],
    },

    // Coding Assessment Results
    codingResults: {
      testCasesPassed: { type: Number, default: 0 },
      totalTestCases: { type: Number, default: 0 },
      executionTime: { type: Number, default: 0 },
      memoryUsed: { type: Number, default: 0 },
      complexityAnalysis: { type: String, default: null },
    },

    // AI Feedback
    feedback: { type: String, default: null },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
    betterAnswer: { type: String, default: null },

    // State
    isEvaluated: { type: Boolean, default: false },
    evaluatedAt: { type: Date, default: null },
    isSkipped: { type: Boolean, default: false },
  },
  { timestamps: true }
);

responseSchema.index({ userId: 1, sessionId: 1 });
responseSchema.index({ questionId: 1 });

module.exports = mongoose.model('Response', responseSchema);
