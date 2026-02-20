/**
 * Application Constants
 */

module.exports = {
  ROLES: {
    USER: 'user',
    ADMIN: 'admin',
    RECRUITER: 'recruiter',
    MENTOR: 'mentor',
  },

  JOB_ROLES: [
    'SDE', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer',
    'Data Analyst', 'Data Scientist', 'DevOps Engineer', 'HR',
    'Product Manager', 'QA Engineer', 'System Design', 'Other',
  ],

  QUESTION_CATEGORIES: [
    'Technical', 'Behavioral', 'HR', 'Situational', 'Coding Logic',
    'System Design', 'Resume-Based', 'Leadership', 'Communication',
  ],

  DIFFICULTY_LEVELS: ['Easy', 'Medium', 'Hard', 'Expert'],

  SIMULATION_MODES: ['Normal', 'Stress', 'Rapid-Fire', 'Panel', 'Company-Specific'],

  ROUND_TYPES: ['Technical', 'HR', 'Mixed', 'Behavioral', 'Coding', 'System Design', 'Managerial'],

  SESSION_STATUS: ['setup', 'started', 'in-progress', 'paused', 'completed', 'abandoned'],

  COMPANY_STYLES: [
    'Google', 'Amazon', 'Microsoft', 'Meta', 'Apple',
    'Netflix', 'Startup', 'Enterprise', 'Consulting', 'Generic',
  ],

  SCORING: {
    MIN: 0,
    MAX: 100,
    PASS_THRESHOLD: 60,
    GOOD_THRESHOLD: 75,
    EXCELLENT_THRESHOLD: 90,
  },

  XP_REWARDS: {
    COMPLETE_INTERVIEW: 50,
    GOOD_SCORE: 25,
    EXCELLENT_SCORE: 50,
    DAILY_STREAK: 15,
    FIRST_INTERVIEW: 100,
  },

  BADGES: {
    FIRST_INTERVIEW: { name: 'First Steps', description: 'Completed first interview', icon: '🎯' },
    STREAK_7: { name: 'Weekly Warrior', description: '7-day practice streak', icon: '🔥' },
    STREAK_30: { name: 'Monthly Master', description: '30-day practice streak', icon: '⚡' },
    SCORE_90: { name: 'Top Performer', description: 'Scored 90+ in an interview', icon: '🏆' },
    ALL_CATEGORIES: { name: 'Well Rounded', description: 'Practiced all question categories', icon: '🌟' },
    CODING_ACE: { name: 'Code Wizard', description: 'Perfect score on coding assessment', icon: '💻' },
  },

  PAGINATION: {
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },

  FILE_UPLOAD: {
    MAX_RESUME_SIZE: 5 * 1024 * 1024, // 5MB
    ALLOWED_RESUME_TYPES: ['.pdf', '.doc', '.docx', '.txt'],
    MAX_PROFILE_IMAGE_SIZE: 2 * 1024 * 1024, // 2MB
  },
};
