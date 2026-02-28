import { configureStore } from '@reduxjs/toolkit';
import authReducer from './authSlice';
import interviewReducer from './interviewSlice';
import questionReducer from './questionSlice';
import analyticsReducer from './analyticsSlice';
import webcamReducer from './webcamSlice';
import themeReducer from './themeSlice';

const store = configureStore({
  reducer: {
    auth: authReducer,
    interview: interviewReducer,
    questions: questionReducer,
    analytics: analyticsReducer,
    webcam: webcamReducer,
    theme: themeReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['webcam/setStream'],
        ignoredPaths: ['webcam.stream'],
      },
    }),
});

export default store;
