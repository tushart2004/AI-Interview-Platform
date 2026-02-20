const mongoose = require('mongoose');

const emotionLogSchema = new mongoose.Schema(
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
    responseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Response',
      default: null,
    },

    // Timestamp within the session
    sessionTimestamp: { type: Number, required: true }, // ms from session start

    // Detected Emotions
    emotions: {
      happy: { type: Number, default: 0 },
      sad: { type: Number, default: 0 },
      angry: { type: Number, default: 0 },
      surprised: { type: Number, default: 0 },
      disgusted: { type: Number, default: 0 },
      fearful: { type: Number, default: 0 },
      neutral: { type: Number, default: 0 },
    },
    dominantEmotion: { type: String, default: 'neutral' },

    // Body Language
    eyeContact: { type: Boolean, default: true },
    headPosition: {
      x: { type: Number, default: 0 },
      y: { type: Number, default: 0 },
    },
    facialConfidence: { type: Number, min: 0, max: 100, default: 0 },

    // Derived Metrics
    confidenceLevel: { type: Number, min: 0, max: 100, default: 50 },
    stressLevel: { type: Number, min: 0, max: 100, default: 0 },
    engagementLevel: { type: Number, min: 0, max: 100, default: 50 },
    nervousnessLevel: { type: Number, min: 0, max: 100, default: 0 },
    attentionLevel: { type: Number, min: 0, max: 100, default: 50 },
  },
  { timestamps: true }
);

emotionLogSchema.index({ sessionId: 1, sessionTimestamp: 1 });
emotionLogSchema.index({ userId: 1, createdAt: -1 });

module.exports = mongoose.model('EmotionLog', emotionLogSchema);
