import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

// Start a new interview session
export const startInterview = createAsyncThunk('interview/start', async (config, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/interviews/start', config);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to start interview');
  }
});

// Submit an answer
export const submitAnswer = createAsyncThunk('interview/submitAnswer', async ({ sessionId, answerData }, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/interviews/${sessionId}/answer`, answerData);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to submit answer');
  }
});

// Complete session
export const completeInterview = createAsyncThunk('interview/complete', async (sessionId, { rejectWithValue }) => {
  try {
    const { data } = await api.post(`/interviews/${sessionId}/complete`);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to complete interview');
  }
});

// Get session details
export const getSession = createAsyncThunk('interview/getSession', async (sessionId, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/interviews/${sessionId}`);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load session');
  }
});

// Get session history
export const getSessionHistory = createAsyncThunk('interview/getHistory', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/interviews/history', { params });
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load history');
  }
});

// Pause session
export const pauseInterview = createAsyncThunk('interview/pause', async (sessionId, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/interviews/${sessionId}/pause`);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to pause');
  }
});

// Resume session
export const resumeInterview = createAsyncThunk('interview/resume', async (sessionId, { rejectWithValue }) => {
  try {
    const { data } = await api.put(`/interviews/${sessionId}/resume`);
    return data.data || data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to resume');
  }
});

const initialState = {
  // Active session
  session: null,
  currentQuestion: null,
  currentRound: 0,
  totalRounds: 0,
  
  // Latest response from AI
  aiResponse: null,
  evaluation: null,
  
  // Session history
  sessions: [],
  totalSessions: 0,
  
  // Realtime data
  emotionSnapshots: [],
  speechData: null,
  
  // UI state
  isInterviewActive: false,
  isPaused: false,
  loading: false,
  submitting: false,
  error: null,
};

const interviewSlice = createSlice({
  name: 'interview',
  initialState,
  reducers: {
    clearInterview: () => initialState,
    clearError: (state) => { state.error = null; },
    addEmotionSnapshot: (state, action) => {
      state.emotionSnapshots.push(action.payload);
      // Keep last 100 snapshots in memory
      if (state.emotionSnapshots.length > 100) {
        state.emotionSnapshots = state.emotionSnapshots.slice(-100);
      }
    },
    setSpeechData: (state, action) => {
      state.speechData = action.payload;
    },
    setCurrentQuestion: (state, action) => {
      state.currentQuestion = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      // Start interview
      .addCase(startInterview.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(startInterview.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload.session;
        state.currentQuestion = action.payload.firstQuestion;
        state.currentRound = 1;
        state.totalRounds = action.payload.session?.totalRounds || action.payload.totalQuestions || action.payload.session?.rounds?.length || 10;
        state.isInterviewActive = true;
        state.aiResponse = action.payload.greeting;
        state.emotionSnapshots = [];
      })
      .addCase(startInterview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Submit answer
      .addCase(submitAnswer.pending, (state) => { state.submitting = true; state.error = null; })
      .addCase(submitAnswer.fulfilled, (state, action) => {
        state.submitting = false;
        state.evaluation = action.payload.evaluation;
        state.currentQuestion = action.payload.nextQuestion || null;
        state.currentRound = action.payload.currentRound || state.currentRound + 1;
        state.aiResponse = action.payload.conductorMessage || action.payload.aiMessage;
        if (action.payload.isComplete) {
          state.isInterviewActive = false;
        }
      })
      .addCase(submitAnswer.rejected, (state, action) => {
        state.submitting = false;
        state.error = action.payload;
      })
      // Complete interview
      .addCase(completeInterview.pending, (state) => { state.loading = true; })
      .addCase(completeInterview.fulfilled, (state, action) => {
        state.loading = false;
        state.session = action.payload.session;
        state.isInterviewActive = false;
      })
      .addCase(completeInterview.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get session
      .addCase(getSession.pending, (state) => { state.loading = true; })
      .addCase(getSession.fulfilled, (state, action) => {
        state.loading = false;
        const session = action.payload.session;
        state.session = session;
        if (session && ['started', 'in-progress'].includes(session.status)) {
          state.isInterviewActive = true;
          // Set current question from session's questions array
          if (session.questions && session.questions.length > 0) {
            const idx = session.currentQuestionIndex || 0;
            state.currentQuestion = session.questions[idx] || session.questions[0];
            state.currentRound = idx + 1;
            state.totalRounds = session.totalRounds || session.questions.length;
          }
        }
      })
      .addCase(getSession.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get history
      .addCase(getSessionHistory.pending, (state) => { state.loading = true; })
      .addCase(getSessionHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.sessions = action.payload.sessions;
        state.totalSessions = action.payload.pagination?.total || action.payload.total || 0;
      })
      .addCase(getSessionHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Pause
      .addCase(pauseInterview.fulfilled, (state) => { state.isPaused = true; })
      // Resume
      .addCase(resumeInterview.fulfilled, (state) => { state.isPaused = false; });
  },
});

export const { clearInterview, clearError, addEmotionSnapshot, setSpeechData, setCurrentQuestion } = interviewSlice.actions;
export default interviewSlice.reducer;
