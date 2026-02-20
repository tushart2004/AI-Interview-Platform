const mongoose = require('mongoose');

const questionBankSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: { type: String, default: '' },
    category: {
      type: String,
      enum: ['Technical', 'Behavioral', 'HR', 'Situational', 'Coding Logic', 'System Design', 'Resume-Based', 'Leadership'],
      required: true,
    },
    jobRole: { type: String, required: true },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Expert', 'Mixed'],
      default: 'Mixed',
    },
    questions: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
    companySpecific: { type: String, default: null },
    tags: [{ type: String }],

    // Admin fields
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isPublic: { type: Boolean, default: true },
    isActive: { type: Boolean, default: true },
    usageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

questionBankSchema.index({ category: 1, jobRole: 1 });

module.exports = mongoose.model('QuestionBank', questionBankSchema);
