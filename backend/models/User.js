const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: 100,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      match: [/^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/, 'Invalid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin', 'recruiter', 'mentor'],
      default: 'user',
    },
    targetRole: {
      type: String,
      enum: [
        'SDE',
        'Frontend Developer',
        'Backend Developer',
        'Full Stack Developer',
        'Data Analyst',
        'Data Scientist',
        'DevOps Engineer',
        'HR',
        'Product Manager',
        'QA Engineer',
        'System Design',
        'Other',
      ],
      default: 'SDE',
    },
    experience: {
      type: String,
      enum: ['Fresher', '0-1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'],
      default: 'Fresher',
    },

    // Profile & Resume
    profileImage: { type: String, default: null },
    resumeUrl: { type: String, default: null },
    resumeText: { type: String, default: null }, // parsed resume text for AI
    skills: [{ type: String, trim: true }],
    bio: { type: String, maxlength: 500 },

    // Interview Stats
    totalInterviews: { type: Number, default: 0 },
    averageScore: { type: Number, default: 0, min: 0, max: 100 },
    totalPracticeHours: { type: Number, default: 0 },
    currentStreak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastInterviewDate: { type: Date, default: null },

    // Gamification
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    badges: [
      {
        name: String,
        description: String,
        earnedAt: { type: Date, default: Date.now },
        icon: String,
      },
    ],

    // Skill Scores (tracked over time)
    skillScores: {
      technical: { type: Number, default: 0 },
      behavioral: { type: Number, default: 0 },
      communication: { type: Number, default: 0 },
      confidence: { type: Number, default: 0 },
      problemSolving: { type: Number, default: 0 },
    },

    // Preferences
    preferredLanguage: { type: String, default: 'en' },
    interviewPreferences: {
      defaultDuration: { type: Number, default: 30 }, // minutes
      webcamEnabled: { type: Boolean, default: true },
      micEnabled: { type: Boolean, default: true },
      difficultyPreference: {
        type: String,
        enum: ['Easy', 'Medium', 'Hard', 'Adaptive'],
        default: 'Adaptive',
      },
    },

    isEmailVerified: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcryptjs.genSalt(12);
  this.password = await bcryptjs.hash(this.password, salt);
});

// Compare password
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcryptjs.compare(enteredPassword, this.password);
};

// Update XP and level
userSchema.methods.addXP = function (points) {
  this.xp += points;
  this.level = Math.floor(this.xp / 500) + 1;
  return this;
};

module.exports = mongoose.model('User', userSchema);
