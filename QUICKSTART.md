# AI Interview Preparation Platform - Quick Start Guide

## 📋 Project Overview

A complete web-based AI-powered interview preparation platform built with the MERN stack. This guide will help you get the project up and running in just a few steps.

## 🚀 Quick Start (5 minutes)

### 1. Prerequisites
- Node.js v14+ and npm installed
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))
- OpenAI API key ([Get one here](https://platform.openai.com/api-keys))
- Code editor (VS Code recommended)

### 2. Clone & Setup Backend

```bash
# Navigate to backend
cd AI-Interview-Platform/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your values:
# MONGODB_URI=your_mongodb_uri
# OPENAI_API_KEY=your_openai_key
# JWT_SECRET=your_secret_key

# Start backend server
npm run dev
```

**Backend will run on:** `http://localhost:5000`

### 3. Setup Frontend

```bash
# In new terminal, navigate to frontend
cd AI-Interview-Platform/frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Start frontend
npm start
```

**Frontend will run on:** `http://localhost:3000`

### 4. Access the Application

Open your browser and go to `http://localhost:3000`

## 📁 Project Structure

```
AI-Interview-Platform/
├── backend/                 # Node.js Express server
│   ├── models/             # Mongoose schemas
│   ├── controllers/        # Business logic
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── services/           # External services
│   ├── config/             # Configuration files
│   └── server.js           # Entry point
│
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── pages/         # Page components
│   │   ├── redux/         # State management
│   │   ├── services/      # API calls
│   │   └── utils/         # Helper functions
│   └── public/
│
└── docs/                   # Documentation files
    ├── BACKEND_SETUP.md
    ├── FRONTEND_SETUP.md
    ├── API_DOCS.md
    ├── DATABASE_SCHEMA.md
    ├── DEPLOYMENT.md
    └── IMPLEMENTATION_ROADMAP.md
```

## 🎯 Key Features Implemented

✅ **User Authentication**
- Register and login with JWT
- Secure password hashing
- Protected routes

✅ **Interview Management**
- Create and configure interview sessions
- Support for multiple job roles and difficulty levels
- Interview progress tracking

✅ **Question Database**
- Store and manage interview questions
- Filter by category, role, and difficulty
- AI-generated question creation

✅ **Response Management**
- Submit and store user answers
- AI-powered answer evaluation
- Detailed feedback with scoring

✅ **User Dashboard**
- View interview statistics
- Track average scores
- Access interview history

✅ **User Profile**
- Manage user information
- Update target job role
- View performance metrics

## 🔌 API Endpoints

### Auth
```
POST   /api/auth/register    - Create account
POST   /api/auth/login       - Login
GET    /api/auth/me          - Get current user
POST   /api/auth/logout      - Logout
```

### Questions
```
GET    /api/questions        - Get all questions
GET    /api/questions/:id    - Get single question
POST   /api/questions        - Create question
POST   /api/questions/generate - Generate with AI
```

### Responses
```
POST   /api/responses/submit      - Submit answer
POST   /api/responses/evaluate/:id - Evaluate answer
GET    /api/responses/user        - Get user responses
```

### Users
```
GET    /api/users/profile   - Get profile
PUT    /api/users/profile   - Update profile
GET    /api/users/stats     - Get statistics
```

[See full API documentation](./docs/API_DOCS.md)

## 🛠️ Development Setup

### Start Both Servers (Recommended)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm start
```

### Environment Variables

**Backend (.env)**
```
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/ai-interview
JWT_SECRET=your_jwt_secret_here
JWT_EXPIRE=7d
OPENAI_API_KEY=sk-...your_key_here...
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

**Frontend (.env)**
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

## 📚 Important Features

### Authentication Flow
1. User registers with email and password
2. Password is hashed with bcryptjs
3. JWT token generated and stored in localStorage
4. Token sent with every API request
5. Protected routes check for valid token

### Interview Flow
1. User configures interview (role, category, difficulty)
2. AI-generated questions loaded
3. User answers each question
4. Answers submitted to backend
5. AI evaluates responses
6. Feedback and scores returned
7. Results displayed in dashboard

### Evaluation Metrics
- **Relevance** (0-100): How well answer addresses the question
- **Clarity** (0-100): How clear and understandable the answer is
- **Completeness** (0-100): How complete the answer is
- **Fluency** (0-100): Language and communication quality
- **Technical Accuracy** (0-100): Technical correctness

## 🧪 Testing the Application

### Test Credentials (After Registration)
```
Email: test@example.com
Password: Test@123456
```

### Test Flow
1. Go to Register page
2. Create account with test email
3. Click "Start Interview"
4. Configure preferred settings
5. Answer the generated questions
6. Submit and view results

## 🚀 Next Steps

### Phase 2: Enhancements
- [ ] Add voice/video interview capability
- [ ] Implement resume upload and analysis
- [ ] Create AI mentor chatbot
- [ ] Add company-specific preparation
- [ ] Implement progress tracking
- [ ] Create performance trends

### Phase 3: Production
- [ ] Set up CI/CD pipeline
- [ ] Deploy to cloud platform
- [ ] Set up monitoring
- [ ] Configure backups
- [ ] Implement logging

## 📖 Documentation

- [Backend Setup Guide](./docs/BACKEND_SETUP.md)
- [Frontend Setup Guide](./docs/FRONTEND_SETUP.md)
- [API Documentation](./docs/API_DOCS.md)
- [Database Schema](./docs/DATABASE_SCHEMA.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)
- [Implementation Roadmap](./docs/IMPLEMENTATION_ROADMAP.md)

## 🔧 Available Scripts

### Backend
```bash
npm start           # Start server
npm run dev         # Start with auto-reload
npm test            # Run tests
```

### Frontend
```bash
npm start           # Start dev server
npm run build       # Build for production
npm test            # Run tests
```

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Find process on port 5000
lsof -i :5000
# Kill process
kill -9 <PID>
```

### MongoDB Connection Error
- Check MongoDB is running
- Verify connection string in .env
- Ensure network access enabled (if using Atlas)

### API Not Found Errors
- Ensure both servers are running
- Check API URL in .env files
- Verify endpoint paths in code

### CORS Errors
- Ensure backend FRONTEND_URL matches frontend URL
- Check that credentials are properly set

## 📝 Common Tasks

### Add New Question Type
1. Update Question model in backend/models/Question.js
2. Add category to enum
3. Update controller logic
4. Test with API

### Change Database
1. Update MONGODB_URI in .env
2. Restart backend server
3. Database collections auto-create

### Modify Frontend UI
1. Edit component in src/components or src/pages
2. Changes auto-reload in development
3. Use Tailwind CSS for styling

### Add New API Endpoint
1. Create controller function
2. Add route in routes file
3. Test with Postman
4. Update API documentation

## 🔐 Security Notes

⚠️ **Important for Development Only**
- Never commit .env files
- Don't share API keys
- Use strong JWT_SECRET
- Always use HTTPS in production

## 📞 Support & Questions

### Getting Help
1. Check documentation files
2. Review code comments
3. Check error messages in console
4. Review Git issues

### Reporting Issues
Include:
- What you were doing
- Expected vs actual behavior
- Error messages
- Steps to reproduce

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## 📄 License

MIT License - See LICENSE file for details

## 🎓 Learning Resources

- [Express.js Guide](https://expressjs.com/)
- [React Docs](https://react.dev/)
- [MongoDB Tutorials](https://docs.mongodb.com/manual/)
- [Redux Documentation](https://redux.js.org/)
- [OpenAI API Guide](https://platform.openai.com/docs/)

---

## Summary

Your AI Interview Platform is now set up! 🎉

**Backend:** http://localhost:5000
**Frontend:** http://localhost:3000

Start by registering a new account and taking your first practice interview!

---

**Last Updated:** February 11, 2024
**Status:** ✅ Ready for Development
