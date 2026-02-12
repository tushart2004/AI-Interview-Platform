# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication

All protected endpoints require a Bearer token in the Authorization header:

```
Authorization: Bearer {token}
```

## Auth Endpoints

### Register User
**POST** `/auth/register`

Request:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "targetRole": "Software Engineer"
}
```

Response:
```json
{
  "message": "User registered successfully",
  "status": "success",
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": "507f1f77...",
      "name": "John Doe",
      "email": "john@example.com",
      "targetRole": "Software Engineer"
    }
  }
}
```

### Login User
**POST** `/auth/login`

Request:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "message": "Login successful",
  "status": "success",
  "data": {
    "token": "eyJhbGc...",
    "user": {
      "id": "507f1f77...",
      "name": "John Doe",
      "email": "john@example.com",
      "targetRole": "Software Engineer",
      "averageScore": 75,
      "totalInterviews": 5
    }
  }
}
```

### Get Current User
**GET** `/auth/me`

Headers: `Authorization: Bearer {token}`

Response:
```json
{
  "message": "User fetched successfully",
  "status": "success",
  "data": {
    "user": { /* user object */ }
  }
}
```

## Question Endpoints

### Get All Questions
**GET** `/questions`

Query Parameters:
- `jobRole` - Filter by job role
- `category` - Filter by category (Technical, Behavioral, HR, etc.)
- `difficulty` - Filter by difficulty (Easy, Medium, Hard)
- `limit` - Number of questions per page (default: 10)
- `page` - Page number (default: 1)

Example:
```
GET /questions?jobRole=Software%20Engineer&category=Technical&difficulty=Medium&limit=5&page=1
```

Response:
```json
{
  "message": "Questions fetched successfully",
  "status": "success",
  "data": {
    "questions": [
      {
        "_id": "507f1f77...",
        "title": "What is REST API?",
        "description": "Explain REST API and its principles",
        "category": "Technical",
        "jobRole": "Software Engineer",
        "difficulty": "Medium",
        "expectedKeyPoints": ["REST principles", "HTTP methods", "Status codes"],
        "sampleAnswer": "REST stands for Representational State Transfer...",
        "estimatedDuration": 180,
        "generatedBy": "ai"
      }
    ],
    "pagination": {
      "total": 50,
      "page": 1,
      "pages": 10
    }
  }
}
```

### Get Single Question
**GET** `/questions/:id`

Response:
```json
{
  "message": "Question fetched successfully",
  "status": "success",
  "data": {
    "question": { /* question object */ }
  }
}
```

### Generate Question Using AI
**POST** `/questions/generate`

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "jobRole": "Software Engineer",
  "category": "Technical",
  "difficulty": "Hard"
}
```

Response:
```json
{
  "message": "Question generated successfully",
  "status": "success",
  "data": {
    "question": { /* generated question object */ }
  }
}
```

### Create Question Manually
**POST** `/questions`

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "title": "Question Title",
  "description": "Question Description",
  "category": "Technical",
  "jobRole": "Frontend Developer",
  "difficulty": "Medium",
  "expectedKeyPoints": ["Point 1", "Point 2"],
  "sampleAnswer": "Sample answer here"
}
```

## Response Endpoints

### Submit Answer
**POST** `/responses/submit`

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "questionId": "507f1f77...",
  "answer": "Complete answer to the question",
  "answerDuration": 180
}
```

Response:
```json
{
  "message": "Answer submitted successfully",
  "status": "success",
  "data": {
    "response": {
      "_id": "507f1f77...",
      "userId": "507f1f77...",
      "questionId": "507f1f77...",
      "answer": "Complete answer...",
      "isEvaluated": false,
      "score": null
    }
  }
}
```

### Evaluate Answer
**POST** `/responses/evaluate/:responseId`

Headers: `Authorization: Bearer {token}`

Response:
```json
{
  "message": "Answer evaluated successfully",
  "status": "success",
  "data": {
    "response": {
      "_id": "507f1f77...",
      "userId": "507f1f77...",
      "questionId": "507f1f77...",
      "answer": "Complete answer...",
      "score": 85,
      "feedback": "Great answer! Here's what you did well...",
      "evaluationDetails": {
        "relevance": 90,
        "clarity": 85,
        "completeness": 80,
        "fluency": 88,
        "technicalAccuracy": 90
      },
      "isEvaluated": true,
      "evaluatedAt": "2024-02-11T10:30:00Z"
    },
    "evaluation": {
      "relevance": 90,
      "clarity": 85,
      "completeness": 80,
      "fluency": 88,
      "technicalAccuracy": 90,
      "overallScore": 85,
      "feedback": "...",
      "strengths": ["Good explanation", "Clear examples"],
      "improvements": ["Add more technical depth"]
    }
  }
}
```

### Get User Responses
**GET** `/responses/user`

Headers: `Authorization: Bearer {token}`

Query Parameters:
- `limit` - Number of responses per page (default: 10)
- `page` - Page number (default: 1)

## User Endpoints

### Get User Profile
**GET** `/users/profile`

Headers: `Authorization: Bearer {token}`

### Update User Profile
**PUT** `/users/profile`

Headers: `Authorization: Bearer {token}`

Request:
```json
{
  "name": "Updated Name",
  "targetRole": "Backend Developer",
  "experience": "3-5 years"
}
```

### Get User Statistics
**GET** `/users/stats`

Headers: `Authorization: Bearer {token}`

Response:
```json
{
  "message": "User statistics fetched successfully",
  "status": "success",
  "data": {
    "stats": {
      "totalInterviews": 10,
      "averageScore": 82,
      "totalResponses": 50,
      "evaluatedResponses": 45
    }
  }
}
```

## Error Responses

### 400 Bad Request
```json
{
  "message": "Please provide name, email, and password",
  "status": "error"
}
```

### 401 Unauthorized
```json
{
  "message": "Invalid or expired token",
  "status": "error"
}
```

### 404 Not Found
```json
{
  "message": "Resource not found",
  "status": "error"
}
```

### 500 Internal Server Error
```json
{
  "message": "Internal server error",
  "status": "error"
}
```

## Rate Limiting

Currently no rate limiting is implemented. Consider adding it for production use.

## Pagination

All list endpoints support pagination:
- `page`: Current page (default: 1)
- `limit`: Items per page (default: 10)
- `pages`: Total number of pages (in response)
- `total`: Total count of items (in response)

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad Request |
| 401 | Unauthorized |
| 404 | Not Found |
| 500 | Internal Server Error |
