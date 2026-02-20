# 🎯 AI Interview Preparation Platform

![Status](https://img.shields.io/badge/Status-Built-brightgreen)
![Version](https://img.shields.io/badge/Version-2.0.0-blue)
![License](https://img.shields.io/badge/License-MIT-green)
![Node](https://img.shields.io/badge/Node.js-18+-339933)
![React](https://img.shields.io/badge/React-18-61DAFB)
![MongoDB](https://img.shields.io/badge/MongoDB-6+-47A248)

---

## 📖 What Is This?

The **AI Interview Preparation Platform** is a full-stack web application that simulates realistic job interviews using artificial intelligence. It goes far beyond simple Q&A — it monitors the candidate through their webcam, listens to their speech, analyzes their emotions in real time, and dynamically adjusts the difficulty of questions based on how they're performing. After completion, the platform generates detailed feedback reports with actionable improvement suggestions.

The platform is designed for three types of users:
- **Candidates** who want to practice and improve their interview skills
- **Recruiters** who want to evaluate and shortlist candidates based on AI-assessed performance
- **Administrators** who manage the platform, users, and question banks

---

## 🧠 The Problem It Solves

Traditional interview preparation has significant limitations:

| Problem | How This Platform Solves It |
|---------|---------------------------|
| **No realistic simulation** — Reading questions from a list doesn't replicate interview pressure | Webcam monitoring + countdown timers + multi-round sessions create real pressure |
| **No feedback on delivery** — Candidates don't know how they *appear* during answers | Emotion analysis tracks confidence, stress, engagement, and eye contact in real time |
| **Generic question banks** — One-size-fits-all questions don't match specific roles | AI generates role-specific questions across 9 categories tailored to the target job |
| **No speech assessment** — Written practice ignores verbal communication skills | Speech recognition captures responses and analyzes filler words, pace, and clarity |
| **Static difficulty** — Questions don't adapt to the candidate's ability level | Adaptive difficulty engine adjusts question complexity based on scores, emotions, and time |
| **Delayed feedback** — Candidates wait days/weeks for interview results | Instant AI-powered evaluation with multi-dimensional scoring after each answer |
| **No progress tracking** — Hard to measure improvement over time | Analytics dashboard with performance charts, skill radar, and peer comparison |
| **No coding assessment** — Technical roles need code evaluation | Built-in coding assessment with language support, test cases, and complexity analysis |

---

## 🌟 The 15 Platform Modules

The platform is organized into 15 tightly integrated modules that work together during a live interview session:

### Module 1: Authentication & Authorization
Handles user registration, login, and role-based access control. Users are assigned one of four roles — **user**, **admin**, **recruiter**, or **mentor** — each with different permissions. JWT tokens manage sessions, and bcryptjs handles password hashing. The system also tracks login streaks for gamification.

### Module 2: AI Interview Conductor
The brain of the platform. This central orchestrator coordinates all other AI agents during a live interview. It determines when to generate the next question, when to evaluate an answer, when to adjust difficulty, and when to capture emotion snapshots. It ensures all modules work in harmony rather than independently.

### Module 3: Question Generation Engine
Uses OpenAI's GPT-3.5-turbo to generate interview questions dynamically based on the candidate's target job role, selected categories, and current difficulty level. Supports 9 question categories:
- Technical, Behavioral, Situational, Problem-Solving, Communication
- Leadership, Domain-Specific, System Design, Coding

Each question includes metadata like expected answer length, time limit, and follow-up potential.

### Module 4: Webcam Monitoring
Accesses the user's camera via the browser's `getUserMedia` API. During an interview, it captures video frames at configurable intervals and sends them for analysis. The webcam feed is displayed in a sidebar with an overlay showing the detected emotion, eye contact status, and confidence/stress meters.

### Module 5: Speech Recognition
Wraps the browser's native Web Speech API to provide continuous speech-to-text transcription. Candidates can toggle between typing their answers and speaking them. The module detects filler words (um, uh, like), measures speaking pace, and captures both interim and final transcripts.

### Module 6: Answer Evaluation
The most sophisticated module. When a candidate submits an answer, the AI evaluates it across multiple dimensions:
- **Accuracy** — How correct and relevant is the answer?
- **Depth** — Does it show deep understanding or surface-level knowledge?
- **Communication** — Is it well-structured and clearly articulated?
- **Confidence** — Does the delivery indicate confidence or uncertainty?

Each dimension receives a score (0-100), and the system generates specific strengths, weaknesses, and a suggested better answer.

### Module 7: Emotion Analysis
Analyzes webcam frames to detect the candidate's emotional state. Recognizes 7 emotions: **happy**, **stressed**, **confused**, **confident**, **nervous**, **neutral**, and **surprised**. Tracks how emotions change throughout the interview and correlates them with answer quality. The emotion history is stored and summarized in the final report.

### Module 8: Adaptive Difficulty
A dynamic engine that adjusts question difficulty in real time. It considers:
- Recent answer scores (accuracy trending up or down?)
- Emotional state (is the candidate too stressed? too comfortable?)
- Response time patterns (answering too quickly or running out of time?)
- Overall session progress

If a candidate is doing well, the engine increases difficulty. If they're struggling, it eases back to maintain engagement without overwhelming them.

### Module 9: Coding Assessment
For technical roles, the platform supports coding questions with:
- Starter code templates in multiple languages
- Test case validation
- Time and space complexity analysis
- Code quality scoring

The AI evaluates not just correctness but also code structure, naming conventions, and efficiency.

### Module 10: Session Management
Manages the entire interview lifecycle. A session can be:
- **Active** — Currently in progress
- **Paused** — Temporarily stopped (can resume)
- **Completed** — Finished and scored
- **Abandoned** — Left without completing

Sessions support multiple rounds (5-25 questions per session), auto-save progress, and store all answers, emotions, and speech data for later review.

### Module 11: Analytics Dashboard
Provides visual insights into a candidate's performance over time:
- **Line charts** showing score trends across the last 10 sessions
- **Radar charts** breaking down skills across 6 dimensions
- **Weak area detection** highlighting skills that need improvement
- **Peer comparison** showing how the candidate ranks against others
- **Stats cards** with total sessions, average score, current streak, and practice hours

### Module 12: Feedback Generator
After each interview, the AI generates a comprehensive feedback report:
- **Verdict** — Strong Hire, Hire, Maybe, No Hire
- **Dimension scores** — Technical, Communication, Problem-Solving, Leadership, Cultural Fit, Adaptability
- **Strengths** — What the candidate did well
- **Areas for improvement** — Specific skills to work on
- **Better answer suggestions** — AI-generated ideal answers for comparison
- **Action plan** — Short-term, medium-term, and long-term improvement steps with recommended resources

### Module 13: Recruiter Panel
Recruiters can browse candidate profiles, view their interview analytics, and shortlist promising candidates. The panel includes search/filter capabilities and displays candidates' skill sets, average scores, and session counts. This module is role-restricted to recruiters and admins only.

### Module 14: Behavioral Simulation
Specializes in behavioral interview questions using the STAR method (Situation, Task, Action, Result). The AI generates scenario-based questions, asks intelligent follow-up questions based on the candidate's response, and evaluates whether the answer demonstrates the required competencies.

### Module 15: Admin Control Panel
A 3-tab admin interface for platform management:
- **Overview** — Total users, sessions, questions, and active interviews
- **User Management** — View all users, change roles via dropdown, delete accounts
- **Question Banks** — Create and manage curated question collections

---

## 📚 Tech Stack

### Backend
| Technology | Purpose |
|-----------|---------|
| **Node.js + Express.js** | REST API server handling 25+ endpoints across 9 route modules |
| **MongoDB + Mongoose** | NoSQL database with 7 collection schemas and relationship modeling |
| **OpenAI API (GPT-3.5-turbo)** | Powers 6 AI agents for question generation, evaluation, emotion analysis, speech analysis, feedback, and interview conduct |
| **JWT + bcryptjs** | Stateless authentication with token-based sessions and secure password hashing |
| **Multer + pdf-parse** | File upload handling for resumes (PDF/DOCX/TXT, ≤5MB) and profile images (≤2MB) |

### Frontend
| Technology | Purpose |
|-----------|---------|
| **React 18** | Component-based UI framework with hooks and functional components |
| **Redux Toolkit** | Centralized state management with 5 slices and async thunks for API communication |
| **React Router v6** | Client-side routing with 12 routes (3 public, 7 protected, 2 role-based) |
| **Tailwind CSS** | Utility-first CSS framework with custom animations, glass morphism, and responsive design |
| **Chart.js + react-chartjs-2** | Data visualization with Line charts (performance trends) and Radar charts (skill breakdown) |
| **Web Speech API** | Native browser speech-to-text for hands-free answer input during interviews |
| **getUserMedia API** | Browser webcam access for real-time video capture and frame analysis |
| **Axios** | HTTP client with a centralized instance, JWT token injection, and automatic 401 redirect |

---

## 🏗️ Architecture Overview

### AI Agent System
The backend uses a multi-agent architecture where specialized AI agents are coordinated by a central orchestrator:

```
                    ┌─────────────────────┐
                    │   AI Orchestrator    │
                    │  (Central Conductor) │
                    └────────┬────────────┘
                             │
        ┌────────────────────┼────────────────────┐
        │            │       │       │             │
   ┌────▼───┐  ┌────▼───┐ ┌─▼──┐ ┌──▼───┐  ┌─────▼────┐
   │Question│  │Answer  │ │Emo-│ │Speech│  │Feedback  │
   │  Gen   │  │ Eval   │ │tion│ │Analy-│  │Generator │
   │ Agent  │  │ Agent  │ │ AI │ │ sis  │  │  Agent   │
   └────────┘  └────────┘ └────┘ └──────┘  └──────────┘
                    │
              ┌─────▼──────┐
              │  Adaptive   │
              │ Difficulty  │
              │   Engine    │
              └─────────────┘
```

Each agent receives a structured prompt, communicates with the OpenAI API through a shared `getAICompletion()` utility, and returns parsed JSON results back to the orchestrator. This design allows agents to be developed, tested, and improved independently.

### Interview Session Lifecycle
```
Setup → Start Session → Question Loop → Complete → Results
                           │
                    ┌──────┼──────┐
                    │      │      │
                  Webcam  Speech  Timer
                  Monitor  Rec   Countdown
                    │      │
                 Emotion  Transcript
                 Analysis  Capture
                    │      │
                    └──┬───┘
                       │
                  AI Evaluation
                  (per answer)
                       │
                  Adaptive Difficulty
                  (next question)
```

### Frontend State Architecture
```
Redux Store
├── authSlice        → User auth, profile, resume upload
├── interviewSlice   → Session, questions, answers, emotions, speech
├── questionSlice    → Question fetching & AI generation
├── analyticsSlice   → Dashboard, suggestions, peer comparison
└── webcamSlice      → Stream, emotion, confidence, stress, engagement
```

---

## 🎯 Usage Flow

### For Candidates
1. **Register** — Create account, select target role and experience level
2. **Setup Interview** — Choose from 12 job roles, 5 simulation modes, difficulty level, question categories, and number of rounds (5-25)
3. **Live Interview** — Answer AI-generated questions with webcam monitoring and speech recognition active; see real-time emotion feedback
4. **Get Results** — View multi-dimensional scores, per-answer AI evaluation, emotion analysis summary, and better answer suggestions
5. **Track Progress** — Dashboard with performance charts, skill radar, weak area detection, and peer comparison
6. **Improve** — Follow AI-generated improvement tips organized by priority, review session history

### For Recruiters
1. **Browse Candidates** — Search and filter by name, skills, or target role
2. **View Analytics** — See detailed performance data and interview history
3. **Shortlist** — Add top candidates to consideration list

### For Admins
1. **Monitor Platform** — View total users, sessions, questions, and activity stats
2. **Manage Users** — Change roles, review accounts, remove users
3. **Question Banks** — Create and manage curated question collections

---

## 📊 Database Schema

7 MongoDB collections store all platform data:

| Collection | Purpose | Key Fields |
|-----------|---------|------------|
| **Users** | Accounts & profiles | name, email, role, skills, gamification (level, XP, badges, streak) |
| **Questions** | Interview questions | text, category, difficulty, jobRole, codingMeta |
| **Sessions** | Interview sessions | userId, config, rounds, status, overallScore, emotionSummary |
| **Responses** | Answers & evaluations | sessionId, questionId, answer, scores (accuracy, depth, communication) |
| **EmotionLogs** | Emotion tracking | sessionId, emotion, confidence, stress, engagement, timestamp |
| **FeedbackReports** | AI feedback | sessionId, verdict, dimensionScores, improvements, careerSuggestions |
| **QuestionBanks** | Curated banks | name, questions, category, difficulty, isPublic |

---

## 📈 Key Statistics

| Metric | Count |
|--------|-------|
| Platform modules | 15 |
| Backend files | ~40 |
| Frontend files | ~49 |
| API endpoints | 25+ |
| React components | 17 |
| React pages | 13 |
| Redux slices | 5 |
| AI agents | 6 + orchestrator |
| MongoDB models | 7 |
| Custom hooks | 3 |

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| **[README.md](./README.md)** | Project overview, theory, and module descriptions (this file) |
| **[ARCHITECTURE.md](./ARCHITECTURE.md)** | Project structure, technical architecture, and code organization |
| **[SETUP_AND_API.md](./SETUP_AND_API.md)** | Installation guide, environment setup, API reference, deployment |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Contributing guidelines |
| [docs/API_DOCS.md](./docs/API_DOCS.md) | Detailed API documentation |
| [docs/DATABASE_SCHEMA.md](./docs/DATABASE_SCHEMA.md) | Database structure details |
| [docs/DEPLOYMENT.md](./docs/DEPLOYMENT.md) | Deployment instructions |

---

## 📜 License

MIT License — feel free to use and modify.

---

## 📅 Last Updated

**Date:** February 19, 2026  
**Version:** 2.0.0  
**Status:** Built — All 15 modules implemented
