import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  stream: null,
  isWebcamOn: false,
  currentEmotion: null,
  confidenceLevel: 0,
  stressLevel: 0,
  engagementLevel: 0,
  eyeContact: true,
  emotionHistory: [],
  error: null,
};

const webcamSlice = createSlice({
  name: 'webcam',
  initialState,
  reducers: {
    setStream: (state, action) => {
      state.stream = action.payload;
      state.isWebcamOn = !!action.payload;
    },
    setCurrentEmotion: (state, action) => {
      state.currentEmotion = action.payload.emotion;
      state.confidenceLevel = action.payload.confidence || state.confidenceLevel;
      state.stressLevel = action.payload.stress || state.stressLevel;
      state.engagementLevel = action.payload.engagement || state.engagementLevel;
      state.eyeContact = action.payload.eyeContact ?? state.eyeContact;
      
      state.emotionHistory.push({
        emotion: action.payload.emotion,
        confidence: action.payload.confidence,
        timestamp: Date.now(),
      });
      
      // Keep last 50 entries
      if (state.emotionHistory.length > 50) {
        state.emotionHistory = state.emotionHistory.slice(-50);
      }
    },
    resetWebcam: () => initialState,
    setWebcamError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setStream, setCurrentEmotion, resetWebcam, setWebcamError } = webcamSlice.actions;
export default webcamSlice.reducer;
