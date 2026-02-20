# 🏗️ Architecture & Project Structure

> Part 2 of 3 — See also: [README.md](./README.md) (Overview & Theory) | [SETUP_AND_API.md](./SETUP_AND_API.md) (Setup & API Reference)

---

## 📂 Complete Project Structure

```
AI-Interview-Platform/
│
├── backend/                              # Express.js API Server
│   ├── config/
│   │   ├── database.js                   # MongoDB connection with retry logic
│   │   ├── ai.js                         # OpenAI singleton client + getAICompletion() utility
│   │   └── constants.js                  # All enums (roles, categories, difficulties, emotions)
│   │
│   ├── models/
│   │   ├── User.js                       # User schema — auth, profile, gamification, skills
│   │   ├── Question.js                   # Question schema — 9 categories, coding metadata
│   │   ├── Session.js                    # Session schema — multi-round, config, emotion summary
│   │   ├── Response.js                   # Response schema — answer text, multi-dimensional scores
│   │   ├── EmotionLog.js                 # Emotion log schema — per-frame emotion snapshots
│   │   ├── FeedbackReport.js             # Feedback schema — verdict, dimensions, action plans
│   │   └── QuestionBank.js              # Question bank schema — curated collections
│   │
│   ├── services/agents/
│   │   ├── orchestrator.js               # Central conductor — coordinates all agents
│   │   ├── interviewConductor.js         # Manages interview flow & question sequencing
│   │   ├── questionGeneration.js         # Generates role-specific questions via GPT
│   │   ├── answerEvaluation.js           # Multi-dimensional answer scoring
│   │   ├── emotionAnalysis.js            # Emotion detection from webcam data
│   │   ├── speechAnalysis.js             # Speech pattern & filler word analysis
│   │   ├── feedbackGenerator.js          # Generates improvement reports & career tips
│   │   ├── adaptiveDifficultyEngine.js   # Adjusts difficulty from score/emotion/time signals
│   │   └── resumeParser.js              # Extracts skills & experience from PDF/DOCX
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js             # JWT token verification — attaches req.user
│   │   ├── roleMiddleware.js             # Role guard — authorize(['admin', 'recruiter'])
│   │   ├── uploadMiddleware.js           # Multer config — resume (5MB) + photo (2MB)
│   │   └── errorHandler.js              # Global error handler with dev/prod modes
│   │
│   ├── controllers/
│   │   ├── authController.js             # register, login, getMe, logout
│   │   ├── userController.js             # getProfile, updateProfile, uploadResume, uploadPhoto
│   │   ├── interviewController.js        # startInterview, submitAnswer, completeInterview, pause, resume
│   │   ├── questionController.js         # getQuestions, createQuestion, generateAIQuestions
│   │   ├── responseController.js         # submitResponse, getSessionResponses, getUserResponses
│   │   ├── analyticsController.js        # getDashboard, getImprovement, getPeerComparison
│   │   ├── feedbackController.js         # getSessionFeedback, getFeedbackHistory
│   │   ├── recruiterController.js        # getCandidates, getCandidateDetail, getCandidateAnalytics
│   │   └── adminController.js           # getStats, getUsers, changeRole, deleteUser, getQuestionBanks
│   │
│   ├── routes/
│   │   ├── authRoutes.js                 # /api/auth/*
│   │   ├── userRoutes.js                 # /api/users/*
│   │   ├── interviewRoutes.js            # /api/interviews/*
│   │   ├── questionRoutes.js             # /api/questions/*
│   │   ├── responseRoutes.js             # /api/responses/*
│   │   ├── analyticsRoutes.js            # /api/analytics/*
│   │   ├── feedbackRoutes.js             # /api/feedback/*
│   │   ├── recruiterRoutes.js            # /api/recruiter/*
│   │   └── adminRoutes.js               # /api/admin/*
│   │
│   ├── server.js                         # Entry point — registers 9 routes, health check, error handler
│   └── package.json                      # v2.0.0 — express, mongoose, openai, jwt, multer, pdf-parse
│
├── frontend/                             # React 18 Application
│   ├── public/
│   │   └── index.html                    # HTML shell with root div
│   │
│   ├── src/
│   │   ├── redux/
│   │   │   ├── store.js                  # configureStore — 5 reducers, serializable check config
│   │   │   ├── authSlice.js              # registerUser, loginUser, loadUser, updateProfile, uploadResume
│   │   │   ├── interviewSlice.js         # startInterview, submitAnswer, completeInterview, pause, resume
│   │   │   ├── questionSlice.js          # fetchQuestions, generateAIQuestions
│   │   │   ├── analyticsSlice.js         # fetchDashboard, fetchImprovementSuggestions, fetchPeerComparison
│   │   │   └── webcamSlice.js            # stream, emotion, confidence, stress, engagement state
│   │   │
│   │   ├── services/
│   │   │   ├── api.js                    # Axios instance — baseURL, JWT interceptor, 401 redirect
│   │   │   ├── webcamService.js          # getUserMedia wrapper — stream, frame capture, emotion sim
│   │   │   └── speechService.js          # Web Speech API wrapper — continuous listen, interim results
│   │   │
│   │   ├── hooks/
│   │   │   ├── useWebcam.js              # videoRef, start/stop webcam, capture frame, emotion loop
│   │   │   ├── useSpeechRecognition.js   # transcript, isListening, start/stop/reset
│   │   │   └── useTimer.js              # countdown, start/pause/reset, formatTime, onComplete
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.js             # Responsive nav — role-based links, mobile hamburger menu
│   │   │   │   ├── Footer.js             # Site footer with links
│   │   │   │   ├── Loading.js            # Spinner component with fullScreen option
│   │   │   │   ├── Modal.js              # Reusable modal — backdrop, size variants (sm/md/lg)
│   │   │   │   └── ProtectedRoute.js     # Auth guard + role guard wrapper
│   │   │   │
│   │   │   ├── interview/
│   │   │   │   ├── WebcamMonitor.js      # Video feed + emotion overlay + confidence/stress bars
│   │   │   │   ├── SpeechRecognizer.js   # Mic toggle + live transcript + browser support check
│   │   │   │   ├── QuestionDisplay.js    # Question card — round counter, category icon, difficulty badge
│   │   │   │   ├── AnswerInput.js        # Text/speech toggle + word count + Ctrl+Enter submit
│   │   │   │   ├── InterviewTimer.js     # Countdown — urgency colors at <60s and <300s
│   │   │   │   ├── EmotionIndicator.js   # Emoji-based emotion display + compact mode
│   │   │   │   └── InterviewControls.js  # Pause/resume, skip, end interview buttons
│   │   │   │
│   │   │   ├── dashboard/
│   │   │   │   ├── StatsCards.js          # 4 gradient cards — sessions, score, streak, hours
│   │   │   │   ├── PerformanceChart.js   # Line chart — last 10 sessions trend
│   │   │   │   ├── SkillBreakdown.js     # Radar chart — 6 skill dimensions
│   │   │   │   └── WeakAreaDetector.js   # Weak skills list with trend-down indicator
│   │   │   │
│   │   │   ├── feedback/
│   │   │   │   ├── FeedbackCard.js       # Verdict display + dimension scores + strengths/improvements
│   │   │   │   ├── ImprovementTips.js    # Priority-colored tips + timeline improvement plan
│   │   │   │   └── BetterAnswerSuggestion.js  # User answer vs AI-suggested answer comparison
│   │   │   │
│   │   │   └── profile/
│   │   │       ├── ResumeUploader.js     # Drag & drop upload — type/size validation, FormData
│   │   │       ├── SkillTags.js          # Add/remove skill tags — Enter key to add
│   │   │       └── InterviewHistory.js   # Session list — status dot, date, duration, score, links
│   │   │
│   │   ├── pages/
│   │   │   ├── HomePage.js               # Hero section, 9 feature cards, CTA section
│   │   │   ├── auth/
│   │   │   │   ├── LoginPage.js          # Email/password form + Redux loginUser
│   │   │   │   └── RegisterPage.js       # Full registration form + password validation
│   │   │   ├── DashboardPage.js          # Stats cards + charts + weak areas + recent sessions
│   │   │   ├── InterviewSetupPage.js     # 12 roles, 5 modes, difficulty, categories, rounds slider
│   │   │   ├── InterviewPage.js          # Live interview — webcam sidebar + question + answer + timer
│   │   │   ├── ResultsPage.js            # 3-tab view — overview / per-answer review / feedback
│   │   │   ├── ProfilePage.js            # Profile form + gamification sidebar + resume + history
│   │   │   ├── AnalyticsPage.js          # Charts + weak areas + AI suggestions + peer comparison
│   │   │   ├── SessionHistoryPage.js     # Full session history list
│   │   │   ├── FeedbackPage.js           # AI feedback report display
│   │   │   ├── AdminPage.js              # 3-tab admin — overview / users table / question banks
│   │   │   └── RecruiterPage.js          # Candidate cards grid with search & filter
│   │   │
│   │   ├── App.js                        # BrowserRouter — 12 routes (3 public, 7 protected, 2 role-based)
│   │   ├── index.js                      # ReactDOM.createRoot — Redux Provider wrapper
│   │   └── index.css                     # Tailwind directives + custom animations + component classes
│   │
│   ├── tailwind.config.js                # Content paths, custom animations, brand colors, fonts
│   └── package.json                      # v2.0.0 — react 18, redux toolkit, tailwind, chart.js, etc.
│
├── docs/                                 # Additional documentation
│   ├── API_DOCS.md
│   ├── BACKEND_SETUP.md
│   ├── DATABASE_SCHEMA.md
│   ├── DEPLOYMENT.md
│   ├── FRONTEND_SETUP.md
│   └── IMPLEMENTATION_ROADMAP.md
│
├── .env.example                          # Environment variables template
├── README.md                             # Part 1 — Overview & theory
├── ARCHITECTURE.md                       # Part 2 — This file
├── SETUP_AND_API.md                      # Part 3 — Setup & API reference
├── CONTRIBUTING.md
└── package.json                          # Root package.json
```

---

## 🔧 Backend Architecture

### Layer Diagram

```
┌──────────────────────────────────────────────────────┐
│                    Client (React)                     │
└──────────────────────┬───────────────────────────────┘
                       │ HTTP / JSON
┌──────────────────────▼───────────────────────────────┐
│                   Express Server                      │
│                    (server.js)                         │
├──────────────────────────────────────────────────────┤
│  Middleware Layer                                      │
│  ┌────────────┐ ┌──────────────┐ ┌────────────────┐  │
│  │ authMiddle- │ │ roleMiddle-  │ │ uploadMiddle-  │  │
│  │ ware (JWT)  │ │ ware (RBAC)  │ │ ware (Multer)  │  │
│  └─────┬──────┘ └──────┬───────┘ └───────┬────────┘  │
├────────▼───────────────▼─────────────────▼───────────┤
│  Route Layer (9 modules)                              │
│  /api/auth | /api/users | /api/interviews | ...       │
├──────────────────────────────────────────────────────┤
│  Controller Layer (9 controllers)                     │
│  Business logic, request validation, response format  │
├──────────────────────────────────────────────────────┤
│  Service Layer (AI Agents)                            │
│  ┌─────────────┐                                      │
│  │ Orchestrator │──► Question Gen Agent                │
│  │              │──► Answer Eval Agent                 │
│  │              │──► Emotion Analysis Agent            │
│  │              │──► Speech Analysis Agent             │
│  │              │──► Feedback Generator Agent          │
│  │              │──► Adaptive Difficulty Engine        │
│  └──────┬──────┘                                      │
│         │                                              │
│  ┌──────▼──────┐    ┌──────────────┐                  │
│  │ OpenAI API  │    │ Resume Parser │                  │
│  │ (GPT-3.5)   │    │ (pdf-parse)   │                  │
│  └─────────────┘    └──────────────┘                  │
├──────────────────────────────────────────────────────┤
│  Model Layer (Mongoose ODM)                           │
│  User | Question | Session | Response | EmotionLog    │
│  FeedbackReport | QuestionBank                        │
├──────────────────────────────────────────────────────┤
│  Config Layer                                         │
│  database.js (MongoDB) | ai.js (OpenAI) | constants   │
└──────────────────────┬───────────────────────────────┘
                       │
┌──────────────────────▼───────────────────────────────┐
│                   MongoDB Database                    │
│              (7 collections, indexed)                 │
└──────────────────────────────────────────────────────┘
```

### Request Lifecycle

1. **Client** sends HTTP request with JWT token in `Authorization` header
2. **authMiddleware** verifies the JWT token and attaches `req.user`
3. **roleMiddleware** (if applied) checks `req.user.role` against allowed roles
4. **Route** matches the URL and delegates to the appropriate controller method
5. **Controller** validates input, calls model methods or AI agents, formats response
6. **AI Agent** (if needed) builds a prompt, calls OpenAI via `getAICompletion()`, parses JSON response
7. **Model** performs MongoDB operations via Mongoose
8. **Response** sent back as JSON: `{ success: true, data: {...} }`
9. **errorHandler** catches any errors and returns structured error responses

### AI Agent Communication Pattern

Every AI agent follows the same pattern:

```javascript
// 1. Build a structured prompt
const prompt = `You are an expert interviewer. Evaluate this answer:
Question: "${question}"
Answer: "${answer}"
Return JSON: { accuracy: 0-100, depth: 0-100, ... }`;

// 2. Call OpenAI through shared utility
const result = await getAICompletion(prompt, {
  temperature: 0.7,
  maxTokens: 1000
});

// 3. Parse and return structured data
return JSON.parse(result);
```

---

## ⚛️ Frontend Architecture

### Component Hierarchy

```
<Provider store={store}>          ← Redux store wraps entire app
  <Router>                        ← React Router v6
    <Navbar />                    ← Always visible, role-aware links
    <Routes>
      <Route "/" → HomePage />
      <Route "/login" → LoginPage />
      <Route "/register" → RegisterPage />
      <ProtectedRoute>
        <Route "/dashboard" → DashboardPage />
        <Route "/interview/setup" → InterviewSetupPage />
        <Route "/interview/:id" → InterviewPage />
        <Route "/results/:id" → ResultsPage />
        <Route "/profile" → ProfilePage />
        <Route "/analytics" → AnalyticsPage />
        <Route "/history" → SessionHistoryPage />
        <Route "/feedback/:id" → FeedbackPage />
      </ProtectedRoute>
      <ProtectedRoute roles={['admin']}>
        <Route "/admin" → AdminPage />
      </ProtectedRoute>
      <ProtectedRoute roles={['recruiter','admin']}>
        <Route "/recruiter" → RecruiterPage />
      </ProtectedRoute>
    </Routes>
    <Footer />                    ← Always visible
    <Toaster />                   ← Toast notifications
  </Router>
</Provider>
```

### Redux Data Flow

```
User Action (click, submit, etc.)
       │
       ▼
  dispatch(asyncThunk)          ← e.g., dispatch(submitAnswer({ sessionId, answer }))
       │
       ▼
  Async Thunk
  ┌─────────────────┐
  │ API call via     │
  │ axios instance   │──► Backend API ──► MongoDB
  │ (services/api.js)│◄── JSON response ◄──┘
  └────────┬────────┘
           │
       ▼ fulfilled / rejected
  Slice Reducer updates state    ← interviewSlice.extraReducers
       │
       ▼
  useSelector() re-renders       ← Components auto-update via React-Redux
```

### Key State Slices

| Slice | Key State Fields | Thunks |
|-------|-----------------|--------|
| **authSlice** | user, token, loading, error | registerUser, loginUser, loadUser, updateProfile, uploadResume |
| **interviewSlice** | session, currentQuestion, currentRound, emotionSnapshots, speechData, isInterviewActive, isPaused | startInterview, submitAnswer, completeInterview, getSession, getSessionHistory, pauseInterview, resumeInterview |
| **questionSlice** | questions, loading | fetchQuestions, generateAIQuestions |
| **analyticsSlice** | dashboard, suggestions, peerComparison | fetchDashboard, fetchImprovementSuggestions, fetchPeerComparison |
| **webcamSlice** | stream, currentEmotion, confidenceLevel, stressLevel, engagementLevel, eyeContact, emotionHistory | (sync reducers only) |

### Interview Page Component Map

The most complex page — `InterviewPage.js` — composes 7 interview components:

```
┌─────────────────────────────────────────────────────┐
│ InterviewPage                                        │
│                                                      │
│  ┌─────────┬──────────────────────────────────────┐  │
│  │ Sidebar │  Top Bar                              │  │
│  │         │  ┌────────┐ ┌────┐ ┌───────┐ ┌─────┐│  │
│  │ Webcam  │  │Timer   │ │Rnd │ │Emotion│ │Ctrls││  │
│  │ Monitor │  │        │ │Info│ │Compact│ │     ││  │
│  │         │  └────────┘ └────┘ └───────┘ └─────┘│  │
│  │ ┌─────┐ │                                      │  │
│  │ │Video│ │  ┌──────────────────────────────────┐│  │
│  │ │Feed │ │  │ QuestionDisplay                  ││  │
│  │ │     │ │  │ (category, difficulty, text)      ││  │
│  │ └─────┘ │  └──────────────────────────────────┘│  │
│  │ Emotion │                                      │  │
│  │ Overlay │  ┌──────────────────────────────────┐│  │
│  │ Confid- │  │ SpeechRecognizer                 ││  │
│  │ ence/   │  │ (mic toggle, live transcript)     ││  │
│  │ Stress  │  └──────────────────────────────────┘│  │
│  │ Bars    │                                      │  │
│  │         │  ┌──────────────────────────────────┐│  │
│  │         │  │ AnswerInput                      ││  │
│  │         │  │ (text area / speech mode toggle)  ││  │
│  │         │  │ (word count, Ctrl+Enter submit)   ││  │
│  │         │  └──────────────────────────────────┘│  │
│  └─────────┴──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

---

## 🗄️ Database Schema Details

### User Model
```javascript
{
  name: String,                    // Required
  email: String,                   // Unique, indexed
  password: String,                // Hashed with bcryptjs
  role: 'user' | 'admin' | 'recruiter' | 'mentor',
  profileImage: String,            // Upload path
  targetRole: String,              // e.g., 'frontend_developer'
  experienceLevel: 'fresher' | 'junior' | 'mid' | 'senior' | 'lead',
  skills: [String],                // e.g., ['React', 'Node.js', 'MongoDB']
  resume: {
    fileName: String,
    filePath: String,
    parsedData: {                   // Extracted by resumeParser agent
      skills: [String],
      experience: String,
      education: String
    }
  },
  gamification: {
    level: Number,                  // Starts at 1
    xp: Number,                    // Experience points
    badges: [{ name, description, earnedAt }],
    streak: { current, longest, lastActivity }
  },
  preferences: {
    difficulty: String,
    categories: [String],
    sessionDuration: Number
  }
}
```

### Session Model
```javascript
{
  userId: ObjectId → User,
  config: {
    jobRole: String,               // e.g., 'backend_developer'
    simulationMode: String,        // standard | pressure | behavioral | technical | comprehensive
    difficulty: String,            // beginner | intermediate | advanced | expert
    categories: [String],          // Selected question categories
    totalRounds: Number,           // 5-25
    useResume: Boolean             // Use parsed resume for tailored questions
  },
  rounds: [{
    roundNumber: Number,
    questionId: ObjectId → Question,
    responseId: ObjectId → Response,
    difficulty: String,
    startedAt: Date,
    completedAt: Date
  }],
  currentRound: Number,
  status: 'active' | 'paused' | 'completed' | 'abandoned',
  overallScore: Number,            // Calculated on completion
  emotionSummary: {
    dominant: String,              // Most frequent emotion
    averageConfidence: Number,
    averageStress: Number,
    averageEngagement: Number
  },
  speechSummary: {
    totalWords: Number,
    averagePace: Number,
    fillerWordCount: Number,
    clarityScore: Number
  },
  startedAt: Date,
  completedAt: Date,
  totalDuration: Number            // Seconds
}
```

### Response Model
```javascript
{
  sessionId: ObjectId → Session,
  questionId: ObjectId → Question,
  userId: ObjectId → User,
  answer: String,                  // User's text answer
  speechTranscript: String,        // If answered via speech
  timeSpent: Number,               // Seconds
  scores: {
    accuracy: Number,              // 0-100
    depth: Number,
    communication: Number,
    confidence: Number,
    overall: Number                // Weighted average
  },
  feedback: {
    strengths: [String],
    weaknesses: [String],
    betterAnswer: String,          // AI-suggested ideal answer
    verdict: String                // Strong Hire / Hire / Maybe / No Hire
  },
  emotionDuringAnswer: {
    dominant: String,
    confidence: Number,
    stress: Number
  },
  codeSubmission: {                // For coding questions
    code: String,
    language: String,
    testResults: [{ input, expected, actual, passed }],
    complexity: { time: String, space: String }
  }
}
```

---

## 🔐 Security Architecture

```
┌──────────────────────────────────────────────┐
│                Security Layers                │
├──────────────────────────────────────────────┤
│                                              │
│  1. CORS Policy                              │
│     └── Only FRONTEND_URL origin allowed     │
│                                              │
│  2. JWT Authentication                       │
│     └── Token in Authorization header        │
│     └── Verified by authMiddleware           │
│     └── Configurable expiry (JWT_EXPIRE)     │
│                                              │
│  3. Role-Based Access Control                │
│     └── roleMiddleware checks req.user.role  │
│     └── Routes restricted: admin, recruiter  │
│                                              │
│  4. Password Security                        │
│     └── bcryptjs with 10 salt rounds         │
│     └── Never returned in API responses      │
│                                              │
│  5. File Upload Validation                   │
│     └── Resume: PDF/DOCX/TXT, max 5MB       │
│     └── Photo: JPEG/PNG/GIF, max 2MB         │
│     └── Multer disk storage with unique names│
│                                              │
│  6. Environment Variables                    │
│     └── All secrets in .env (never committed)│
│     └── .env.example as template             │
│                                              │
│  7. Error Handling                           │
│     └── Global errorHandler middleware       │
│     └── Stack traces only in development     │
│     └── Structured { success, error } format │
│                                              │
│  8. Client-Side Guards                       │
│     └── ProtectedRoute component             │
│     └── Auto-redirect on 401 response        │
│     └── Token stored in localStorage         │
│                                              │
└──────────────────────────────────────────────┘
```

---

## 📅 Last Updated

**Date:** February 19, 2026  
**Version:** 2.0.0
