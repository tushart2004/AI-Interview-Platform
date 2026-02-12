# Frontend Setup Guide

## Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Backend server running (see BACKEND_SETUP.md)

## Installation Steps

### 1. Navigate to Frontend Directory
```bash
cd AI-Interview-Platform/frontend
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update the `.env` file:
```
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
```

### 4. Start the Frontend Development Server
```bash
npm start
```

The application will run on `http://localhost:3000`

## Build for Production

```bash
npm run build
```

This creates an optimized production build in the `build/` folder.

## Project Structure

```
src/
├── components/        # Reusable React components
│   ├── Navbar.js
│   └── Footer.js
├── pages/            # Page components
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── RegisterPage.js
│   ├── DashboardPage.js
│   ├── InterviewPage.js
│   ├── ProfilePage.js
│   └── ResultsPage.js
├── redux/           # Redux store and slices
│   ├── store.js
│   └── authSlice.js
├── services/        # API and external services
│   └── api.js
├── utils/          # Utility functions
└── App.js          # Root component
```

## Key Features

### 1. Authentication
- Register new users
- Login with email and password
- JWT token-based authentication
- Persistent login (token stored in localStorage)

### 2. Interview Practice
- Configure interview parameters
- Answer AI-generated questions
- Navigate between questions
- Submit and evaluate responses

### 3. Dashboard
- View interview statistics
- Track average score
- See total interviews completed
- Quick access to start new interviews

### 4. Profile Management
- View and edit user profile
- Update target job role
- View experience level
- Check interview statistics

## Dependencies

### Main Dependencies
- **react**: UI library
- **react-dom**: React DOM rendering
- **react-router-dom**: Client-side routing
- **redux** & **react-redux**: State management
- **axios**: HTTP client
- **tailwindcss**: CSS framework
- **react-hot-toast**: Toast notifications
- **react-icons**: Icon library

### Dev Dependencies
- **@testing-library/react**: Testing utilities
- **@testing-library/jest-dom**: Jest DOM matchers

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| REACT_APP_API_URL | Backend API base URL | http://localhost:5000/api |
| REACT_APP_ENV | Environment | development |

## Common Issues and Solutions

### API Connection Error
- Ensure backend server is running on port 5000
- Check REACT_APP_API_URL in .env matches your backend URL
- Verify CORS is properly configured in backend

### Styling Issues
- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Restart development server
- Check that Tailwind CSS is properly configured

### Login Not Working
- Verify backend is running
- Check that credentials are correct
- Clear browser cache and localStorage
- Check browser console for detailed error messages

## Tailwind CSS Configuration

Tailwind CSS is configured in `tailwind.config.js`. Custom styles can be added to `src/index.css`.

## Redux Store Structure

The Redux store currently manages:
- **auth**: User authentication state
  - user: Current user object
  - token: JWT token
  - loading: Loading state
  - error: Error messages

## API Integration

All API calls go through the `services/api.js` file which uses Axios with:
- Automatic token injection in request headers
- Error handling
- Base URL configuration

## Routes

### Public Routes
- `/` - Home page
- `/login` - Login page
- `/register` - Registration page

### Protected Routes (requires login)
- `/dashboard` - User dashboard
- `/interview` - Start interview
- `/profile` - User profile
- `/results/:sessionId` - Interview results

## Testing

```bash
npm test
```

## Deployment

### Vercel (Recommended for React)
```bash
npm install -g vercel
vercel
```

### Heroku
```bash
heroku create your-app-name
npm run build
git push heroku main
```

### Docker
Create a `Dockerfile` in the frontend directory and build:
```bash
docker build -t ai-interview-frontend .
docker run -p 3000:3000 ai-interview-frontend
```

## Performance Optimization Tips

1. Use `React.memo` for expensive components
2. Implement code-splitting with React.lazy
3. Optimize images
4. Use Redux selectors to prevent unnecessary re-renders
5. Enable production build compression

## Next Steps
1. Connect to your running backend server
2. Update your API URL in .env
3. Test the complete flow (register → interview → results)
4. Deploy to production
