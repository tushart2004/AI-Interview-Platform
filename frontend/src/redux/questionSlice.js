import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchQuestions = createAsyncThunk('questions/fetch', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/questions', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load questions');
  }
});

export const generateAIQuestions = createAsyncThunk('questions/generate', async (config, { rejectWithValue }) => {
  try {
    const { data } = await api.post('/questions/generate', config);
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to generate questions');
  }
});

const initialState = {
  questions: [],
  total: 0,
  loading: false,
  error: null,
};

const questionSlice = createSlice({
  name: 'questions',
  initialState,
  reducers: {
    clearQuestions: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchQuestions.pending, (state) => { state.loading = true; })
      .addCase(fetchQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.questions = action.payload.questions;
        state.total = action.payload.total;
      })
      .addCase(fetchQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(generateAIQuestions.pending, (state) => { state.loading = true; })
      .addCase(generateAIQuestions.fulfilled, (state, action) => {
        state.loading = false;
        state.questions = [...state.questions, ...(action.payload.questions || [])];
      })
      .addCase(generateAIQuestions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearQuestions } = questionSlice.actions;
export default questionSlice.reducer;
