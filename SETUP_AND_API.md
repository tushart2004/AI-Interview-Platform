# 🚀 Setup & API Reference

> Part 3 of 3 — See also: [README.md](./README.md) (Overview & Theory) | [ARCHITECTURE.md](./ARCHITECTURE.md) (Architecture & Structure)

---

## 📋 Prerequisites

| Requirement | Version | Purpose |
|-------------|---------|---------|
| **Node.js** | v18+ | Runtime for backend and frontend build tools |
| **npm** | v9+ | Package manager (comes with Node.js) |
| **MongoDB** | v6+ | Database — local install or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) (free tier) |
| **OpenAI API Key** | — | Required for AI agents — get one at [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| **Modern Browser** | Chrome/Edge/Firefox | WebRTC (webcam) and Web Speech API support |

---

## ⚙️ Installation

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd AI-Interview-Platform
```

### Step 2: Configure Environment Variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
# Server
PORT=5000

# MongoDB
MONGODB_URI=mongodb://localhost:27017/ai-interview-platform

# JWT Authentication
JWT_SECRET=your-super-secret-key-change-this
JWT_EXPIRE=7d

# OpenAI
OPENAI_API_KEY=sk-your-openai-api-key-here
AI_MODEL=gpt-3.5-turbo

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

> **MongoDB Atlas users:** Replace `MONGODB_URI` with your Atlas connection string:
> `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/ai-interview-platform`

### Step 3: Install & Start Backend

```bash
cd backend
npm install
npm run dev
```

You should see:
```
╔═══════════════════════════════════════════════╗
║   AI Interview Platform v2.0                  ║
║   Server running on port 5000                 ║
║   15 Modules Active                           ║
╚═══════════════════════════════════════════════╝
```

### Step 4: Install & Start Frontend (new terminal)

```bash
cd frontend
npm install
npm start
```

The React app opens at `http://localhost:3000`.

### Step 5: Verify

| Check | URL | Expected |
|-------|-----|----------|
| Frontend | http://localhost:3000 | Landing page with hero section |
| Backend health | http://localhost:5000/api/health | JSON with `status: "running"` and 15 modules listed |
| Database | Backend console | `MongoDB Connected: localhost` |

---

## 🐛 Troubleshooting

### Common Issues

| Problem | Cause | Solution |
|---------|-------|----------|
| `ECONNREFUSED 127.0.0.1:27017` | MongoDB not running | Start MongoDB service: `mongod` or check Atlas connection string |
| `Port 5000 already in use` | Another process on port 5000 | Kill it: `npx kill-port 5000` or change PORT in .env |
| `Invalid API Key` | Wrong or missing OpenAI key | Verify key at platform.openai.com, check .env has no extra spaces |
| CORS error in browser | Frontend URL mismatch | Set `FRONTEND_URL=http://localhost:3000` in .env |
| Blank page on frontend | Build/cache issue | Delete `node_modules`, run `npm install` again |
| Webcam not working | Browser permissions | Click "Allow" when prompted, or check browser settings |
| Speech recognition fails | Unsupported browser | Use Chrome or Edge (Firefox has limited Web Speech API support) |
| `Cannot find module` | Missing dependency | Run `npm install` in the affected directory |

### Reset Everything

```bash
# Stop both servers (Ctrl+C)

# Backend
cd backend
Remove-Item -Recurse -Force node_modules   # Windows
npm install

# Frontend
cd ../frontend
Remove-Item -Recurse -Force node_modules   # Windows
npm install
```

---

## 🔌 Complete API Reference

### Base URL
```
http://localhost:5000/api
```

All protected endpoints require the `Authorization` header:
```
Authorization: Bearer <jwt-token>
```

---

### 1. Authentication — `/api/auth`

#### POST `/api/auth/register`
Create a new user account.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "targetRole": "frontend_developer",
  "experienceLevel": "mid"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user"
    }
  }
}
```

#### POST `/api/auth/login`
Login with email and password.

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "_id": "...", "name": "John Doe", "role": "user" }
  }
}
```

#### GET `/api/auth/me` 🔒
Get the currently authenticated user.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "user",
      "targetRole": "frontend_developer",
      "skills": ["React", "JavaScript"],
      "gamification": { "level": 3, "xp": 450, "streak": { "current": 5 } }
    }
  }
}
```

#### POST `/api/auth/logout` 🔒
Logout (client-side token removal).

---

### 2. Users — `/api/users`

#### GET `/api/users/profile` 🔒
Get full user profile with gamification data.

#### PUT `/api/users/profile` 🔒
Update profile fields.

**Body:**
```json
{
  "name": "John Updated",
  "targetRole": "fullstack_developer",
  "experienceLevel": "senior",
  "skills": ["React", "Node.js", "MongoDB", "TypeScript"]
}
```

#### POST `/api/users/upload-resume` 🔒
Upload resume file (PDF, DOCX, or TXT, max 5MB).

**Body:** `multipart/form-data` with `resume` field.

#### POST `/api/users/upload-photo` 🔒
Upload profile image (JPEG, PNG, or GIF, max 2MB).

**Body:** `multipart/form-data` with `photo` field.

---

### 3. Interviews — `/api/interviews`

#### POST `/api/interviews/start` 🔒
Start a new interview session.

**Body:**
```json
{
  "jobRole": "frontend_developer",
  "simulationMode": "standard",
  "difficulty": "intermediate",
  "categories": ["technical", "behavioral", "problem_solving"],
  "totalRounds": 10,
  "useResume": true
}
```

**Valid job roles:** `frontend_developer`, `backend_developer`, `fullstack_developer`, `data_scientist`, `devops_engineer`, `mobile_developer`, `ml_engineer`, `cloud_architect`, `cybersecurity_analyst`, `product_manager`, `ui_ux_designer`, `qa_engineer`

**Valid simulation modes:** `standard`, `pressure`, `behavioral`, `technical`, `comprehensive`

**Valid difficulties:** `beginner`, `intermediate`, `advanced`, `expert`

**Response (201):**
```json
{
  "success": true,
  "data": {
    "session": {
      "_id": "session123",
      "config": { "jobRole": "frontend_developer", ... },
      "currentRound": 1,
      "status": "active"
    },
    "firstQuestion": {
      "_id": "q1",
      "text": "Explain the virtual DOM in React...",
      "category": "technical",
      "difficulty": "intermediate"
    }
  }
}
```

#### POST `/api/interviews/:sessionId/answer` 🔒
Submit an answer for the current question.

**Body:**
```json
{
  "answer": "The virtual DOM is a lightweight copy of the actual DOM...",
  "speechTranscript": "optional speech-to-text transcript",
  "timeSpent": 120,
  "emotionData": {
    "dominant": "confident",
    "confidence": 78,
    "stress": 25
  }
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "evaluation": {
      "scores": { "accuracy": 82, "depth": 75, "communication": 88, "confidence": 80, "overall": 81 },
      "feedback": {
        "strengths": ["Clear explanation", "Good examples"],
        "weaknesses": ["Could mention reconciliation algorithm"],
        "betterAnswer": "The virtual DOM is..."
      }
    },
    "nextQuestion": {
      "_id": "q2",
      "text": "How does React's reconciliation algorithm work?",
      "difficulty": "advanced"
    },
    "sessionProgress": { "currentRound": 2, "totalRounds": 10 }
  }
}
```

#### POST `/api/interviews/:sessionId/complete` 🔒
Complete the interview and generate final scores.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "session": {
      "status": "completed",
      "overallScore": 78,
      "emotionSummary": { "dominant": "confident", "averageConfidence": 72 },
      "speechSummary": { "totalWords": 1250, "clarityScore": 85 },
      "totalDuration": 1800
    }
  }
}
```

#### GET `/api/interviews/:sessionId` 🔒
Get full session details including all rounds.

#### GET `/api/interviews/history` 🔒
Get all interview sessions for the current user.

**Query params:** `?page=1&limit=10&status=completed`

#### POST `/api/interviews/:sessionId/pause` 🔒
Pause an active interview.

#### POST `/api/interviews/:sessionId/resume` 🔒
Resume a paused interview.

---

### 4. Questions — `/api/questions`

#### GET `/api/questions` 🔒
Get questions with optional filters.

**Query params:** `?category=technical&difficulty=intermediate&jobRole=frontend_developer&limit=20`

#### POST `/api/questions` 🔒 (Admin)
Create a new question manually.

**Body:**
```json
{
  "text": "What is the difference between let, const, and var?",
  "category": "technical",
  "difficulty": "beginner",
  "jobRole": "frontend_developer",
  "expectedAnswerLength": "medium",
  "timeLimit": 180
}
```

#### POST `/api/questions/generate` 🔒
AI-generate questions for a specific role and category.

**Body:**
```json
{
  "jobRole": "backend_developer",
  "category": "system_design",
  "difficulty": "advanced",
  "count": 5
}
```

#### GET `/api/questions/:id` 🔒
Get a single question by ID.

---

### 5. Responses — `/api/responses`

#### POST `/api/responses/submit` 🔒
Submit and evaluate an answer (alternative to interview flow).

**Body:**
```json
{
  "sessionId": "session123",
  "questionId": "q1",
  "answer": "My answer text here...",
  "timeSpent": 90
}
```

#### GET `/api/responses/session/:sessionId` 🔒
Get all responses for a specific session.

#### GET `/api/responses/user` 🔒
Get all responses for the current user.

---

### 6. Analytics — `/api/analytics`

#### GET `/api/analytics/dashboard` 🔒
Get dashboard data: stats, chart data, skill breakdown.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalSessions": 24,
      "averageScore": 76,
      "currentStreak": 5,
      "totalHours": 12.5
    },
    "recentSessions": [...],
    "performanceTrend": [
      { "date": "2026-02-10", "score": 72 },
      { "date": "2026-02-12", "score": 78 },
      ...
    ],
    "skillBreakdown": {
      "technical": 82,
      "communication": 75,
      "problemSolving": 80,
      "leadership": 65,
      "culturalFit": 88,
      "adaptability": 71
    },
    "weakAreas": ["leadership", "adaptability"]
  }
}
```

#### GET `/api/analytics/improvement` 🔒
Get AI-generated improvement suggestions.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "suggestions": [
      {
        "area": "System Design",
        "priority": "high",
        "tip": "Practice designing distributed systems...",
        "resources": ["System Design Primer", "Designing Data-Intensive Applications"]
      }
    ],
    "improvementPlan": {
      "shortTerm": ["Review SOLID principles", "Practice behavioral questions"],
      "mediumTerm": ["Build a side project", "Do mock interviews"],
      "longTerm": ["Contribute to open source", "Mentor others"]
    }
  }
}
```

#### GET `/api/analytics/peer-comparison` 🔒
Compare performance against other users.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "userAverage": 76,
    "peerAverage": 71,
    "percentile": 68,
    "totalUsers": 1250
  }
}
```

---

### 7. Feedback — `/api/feedback`

#### GET `/api/feedback/session/:sessionId` 🔒
Get or generate a feedback report for a completed session.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "report": {
      "sessionId": "session123",
      "verdict": "Hire",
      "overallScore": 78,
      "dimensionScores": {
        "technical": 82,
        "communication": 75,
        "problemSolving": 80,
        "leadership": 65,
        "culturalFit": 88,
        "adaptability": 71
      },
      "strengths": ["Strong technical fundamentals", "Clear communication"],
      "improvements": ["Work on system design", "Practice leadership scenarios"],
      "weaknesses": ["Struggled with time management under pressure"],
      "careerSuggestions": ["Consider specializing in frontend architecture"],
      "improvementPlan": {
        "shortTerm": [...],
        "mediumTerm": [...],
        "longTerm": [...]
      }
    }
  }
}
```

#### GET `/api/feedback/history` 🔒
Get all feedback reports for the current user.

---

### 8. Recruiter — `/api/recruiter` 🔒 (Recruiter/Admin only)

#### GET `/api/recruiter/candidates`
List candidates with optional search.

**Query params:** `?search=react&role=frontend_developer&page=1&limit=20`

#### GET `/api/recruiter/candidates/:id`
Get detailed candidate profile.

#### GET `/api/recruiter/candidates/:id/analytics`
Get candidate's performance analytics.

#### POST `/api/recruiter/shortlist`
Add a candidate to the shortlist.

**Body:**
```json
{
  "candidateId": "user123",
  "notes": "Strong React skills, good communication"
}
```

---

### 9. Admin — `/api/admin` 🔒 (Admin only)

#### GET `/api/admin/stats`
Platform-wide statistics.

**Response (200):**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1250,
    "totalSessions": 8500,
    "totalQuestions": 3200,
    "activeInterviews": 12
  }
}
```

#### GET `/api/admin/users`
List all users with pagination.

**Query params:** `?page=1&limit=25&role=user`

#### PUT `/api/admin/users/:id/role`
Change a user's role.

**Body:**
```json
{
  "role": "recruiter"
}
```

#### DELETE `/api/admin/users/:id`
Delete a user account.

#### GET `/api/admin/questions`
Manage question banks.

---

## 🔐 API Error Responses

All errors follow this format:

```json
{
  "success": false,
  "error": "Error message here"
}
```

| Status Code | Meaning |
|-------------|---------|
| 400 | Bad Request — missing or invalid fields |
| 401 | Unauthorized — missing or invalid JWT token |
| 403 | Forbidden — insufficient role permissions |
| 404 | Not Found — resource doesn't exist |
| 500 | Server Error — internal failure |

---

## 🧪 API Testing Examples

### Using curl (PowerShell)

```powershell
# Register
$body = '{"name":"Test User","email":"test@example.com","password":"password123"}'
Invoke-RestMethod -Uri "http://localhost:5000/api/auth/register" -Method POST -Body $body -ContentType "application/json"

# Login
$body = '{"email":"test@example.com","password":"password123"}'
$response = Invoke-RestMethod -Uri "http://localhost:5000/api/auth/login" -Method POST -Body $body -ContentType "application/json"
$token = $response.data.token

# Start interview (authenticated)
$headers = @{ Authorization = "Bearer $token" }
$body = '{"jobRole":"frontend_developer","simulationMode":"standard","difficulty":"intermediate","totalRounds":5}'
Invoke-RestMethod -Uri "http://localhost:5000/api/interviews/start" -Method POST -Body $body -ContentType "application/json" -Headers $headers

# Get dashboard
Invoke-RestMethod -Uri "http://localhost:5000/api/analytics/dashboard" -Method GET -Headers $headers
```

### Using Postman

1. Import the endpoints listed above
2. Set base URL to `http://localhost:5000/api`
3. Login first to get a JWT token
4. Add `Authorization: Bearer <token>` to all protected requests
5. Use `Content-Type: application/json` for POST/PUT requests

---

## 🚀 Deployment

### Production Environment Variables

```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/ai-interview-platform
JWT_SECRET=<generate-a-64-char-random-string>
JWT_EXPIRE=7d
OPENAI_API_KEY=sk-your-production-key
AI_MODEL=gpt-3.5-turbo
FRONTEND_URL=https://your-domain.com
```

> Generate a strong JWT secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`

### Build Frontend for Production

```bash
cd frontend
npm run build
```

This creates an optimized `build/` folder ready for static hosting.

### Deploy Options

| Platform | Frontend | Backend | Notes |
|----------|----------|---------|-------|
| **Railway** | ✅ | ✅ | Connect GitHub repo, set env vars, auto-deploy |
| **Render** | ✅ | ✅ | Free tier available, auto-deploy from Git |
| **Vercel + Railway** | Vercel | Railway | Best performance — Vercel CDN for frontend |
| **AWS** | S3 + CloudFront | EC2 / ECS | Enterprise-grade, scalable |
| **Azure** | Static Web Apps | App Service | Enterprise, integrates with Azure DevOps |
| **Docker** | Container | Container | Containerize both, use docker-compose |

### Docker Deployment (Example)

```dockerfile
# backend/Dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY . .
EXPOSE 5000
CMD ["node", "server.js"]
```

```yaml
# docker-compose.yml
version: '3.8'
services:
  backend:
    build: ./backend
    ports:
      - "5000:5000"
    env_file: .env
    depends_on:
      - mongo

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"

  mongo:
    image: mongo:6
    ports:
      - "27017:27017"
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes and test them
4. Commit: `git commit -m 'Add amazing feature'`
5. Push: `git push origin feature/amazing-feature`
6. Open a Pull Request

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed guidelines.

---

## 📜 License

MIT License — feel free to use and modify.

---

## 📅 Last Updated

**Date:** February 19, 2026  
**Version:** 2.0.0
