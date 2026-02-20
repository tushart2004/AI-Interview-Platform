const mongoose = require('mongoose');

const feedbackReportSchema = new mongoose.Schema(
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

    // Overall Assessment
    overallRating: { type: Number, min: 0, max: 100, default: 0 },
    verdict: {
      type: String,
      enum: ['Strong Hire', 'Hire', 'Lean Hire', 'Lean No Hire', 'No Hire'],
      default: 'Lean No Hire',
    },

    // Dimensional Scores
    scores: {
      knowledge: { type: Number, min: 0, max: 100, default: 0 },
      communication: { type: Number, min: 0, max: 100, default: 0 },
      confidence: { type: Number, min: 0, max: 100, default: 0 },
      problemSolving: { type: Number, min: 0, max: 100, default: 0 },
      technical: { type: Number, min: 0, max: 100, default: 0 },
      behavioral: { type: Number, min: 0, max: 100, default: 0 },
    },

    // Detailed Feedback
    summary: { type: String, required: true },
    strengths: [{ type: String }],
    weaknesses: [{ type: String }],
    improvementTips: [
      {
        area: String,
        tip: String,
        priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
      },
    ],
    recommendedPracticeAreas: [{ type: String }],

    // Better Answer Suggestions
    betterAnswers: [
      {
        questionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Question' },
        userAnswer: String,
        suggestedAnswer: String,
        improvement: String,
      },
    ],

    // Improvement Plan
    improvementPlan: {
      shortTerm: [{ type: String }], // next 1 week
      mediumTerm: [{ type: String }], // next 1 month
      longTerm: [{ type: String }], // next 3 months
      resources: [
        {
          title: String,
          url: String,
          type: { type: String, enum: ['Article', 'Video', 'Course', 'Book', 'Practice'] },
        },
      ],
    },

    // Career Roadmap Suggestion
    careerSuggestions: {
      readiness: { type: String, default: null }, // "Ready", "Almost Ready", "Needs Work"
      suggestedRoles: [{ type: String }],
      skillGaps: [{ type: String }],
    },

    // Export
    pdfUrl: { type: String, default: null },
    isExported: { type: Boolean, default: false },
  },
  { timestamps: true }
);

feedbackReportSchema.index({ userId: 1, createdAt: -1 });
feedbackReportSchema.index({ sessionId: 1 });

module.exports = mongoose.model('FeedbackReport', feedbackReportSchema);
