import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../services/api';

export const fetchDashboard = createAsyncThunk('analytics/dashboard', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/analytics/dashboard');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load dashboard');
  }
});

export const fetchImprovementSuggestions = createAsyncThunk('analytics/suggestions', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/analytics/suggestions');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load suggestions');
  }
});

export const fetchPeerComparison = createAsyncThunk('analytics/peers', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/analytics/peer-comparison');
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to load comparison');
  }
});

const initialState = {
  dashboard: null,
  suggestions: null,
  peerComparison: null,
  loading: false,
  error: null,
};

const analyticsSlice = createSlice({
  name: 'analytics',
  initialState,
  reducers: {
    clearAnalytics: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (state) => { state.loading = true; })
      .addCase(fetchDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.dashboard = action.payload;
      })
      .addCase(fetchDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchImprovementSuggestions.fulfilled, (state, action) => {
        state.suggestions = action.payload;
      })
      .addCase(fetchPeerComparison.fulfilled, (state, action) => {
        state.peerComparison = action.payload;
      });
  },
});

export const { clearAnalytics } = analyticsSlice.actions;
export default analyticsSlice.reducer;
