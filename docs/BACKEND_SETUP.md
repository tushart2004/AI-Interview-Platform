# Backend Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed locally or MongoDB Atlas account)
- npm or yarn

## Installation Steps

### 1. Navigate to Backend Directory
```bash
cd AI-Interview-Platform/backend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your configuration:

```bash
cp .env.example .env
```

Update the `.env` file with your actual values:
```
PORT=5000
MONGODB_URI=mongodb+srv://your_username:your_password@your_cluster.mongodb.net/ai-interview
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
OPENAI_API_KEY=your_openai_api_key_here
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
```

### 4. Start the Backend Server

#### Development Mode (with auto-reload)
```bash
npm run dev
```

#### Production Mode
```bash
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- **POST** `/api/auth/register` - Register a new user
- **POST** `/api/auth/login` - Login user
- **GET** `/api/auth/me` - Get current user (requires token)
- **POST** `/api/auth/logout` - Logout user

### Questions
- **GET** `/api/questions` - Get all questions (with filters)
- **GET** `/api/questions/:id` - Get single question
- **POST** `/api/questions/generate` - Generate question using AI
- **POST** `/api/questions` - Create question manually
- **DELETE** `/api/questions/:id` - Delete question

### Responses
- **POST** `/api/responses/submit` - Submit an answer
- **POST** `/api/responses/evaluate/:responseId` - Evaluate answer using AI
- **GET** `/api/responses/user` - Get user's responses
- **GET** `/api/responses/:id` - Get single response

### Users
- **GET** `/api/users/profile` - Get user profile
- **PUT** `/api/users/profile` - Update user profile
- **GET** `/api/users/stats` - Get user statistics

## Database Schema

### User Collection
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (user/admin),
  targetRole: String,
  experience: String,
  totalInterviews: Number,
  averageScore: Number,
  isEmailVerified: Boolean,
  createdAt: Date,
  updatedAt: Date
}
```

### Question Collection
```javascript
{
  title: String,
  description: String,
  category: String,
  jobRole: String,
  difficulty: String,
  expectedKeyPoints: [String],
  sampleAnswer: String,
  estimatedDuration: Number,
  generatedBy: String (ai/manual),
  createdAt: Date,
  updatedAt: Date
}
```

### Response Collection
```javascript
{
  userId: ObjectId (ref: User),
  questionId: ObjectId (ref: Question),
  answer: String,
  score: Number,
  feedback: String,
  evaluationDetails: {
    relevance: Number,
    clarity: Number,
    completeness: Number,
    fluency: Number,
    technicalAccuracy: Number
  },
  isEvaluated: Boolean,
  evaluatedAt: Date,
  createdAt: Date,
  updatedAt: Date
}
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running
- Check your MONGODB_URI in .env file
- Verify network access if using MongoDB Atlas

### OpenAI API Error
- Verify your OPENAI_API_KEY is correct
- Check that your OpenAI account has sufficient credits
- Ensure your API key has the right permissions

### CORS Error
- Update FRONTEND_URL in .env to match your frontend URL
- For development: `http://localhost:3000`

## Testing the Backend

You can use Postman or cURL to test the APIs. Here's an example:

```bash
# Register
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

## Next Steps
1. Set up the frontend (see FRONTEND_SETUP.md)
2. Configure your OpenAI API key for AI features
3. Set up MongoDB database
4. Test all API endpoints
