import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth APIs
export const authAPI = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  getCurrentUser: () => apiClient.get('/auth/me'),
  logout: () => apiClient.post('/auth/logout'),
};

// Question APIs
export const questionAPI = {
  getQuestions: (filters = {}) => apiClient.get('/questions', { params: filters }),
  getQuestion: (id) => apiClient.get(`/questions/${id}`),
  generateQuestion: (data) => apiClient.post('/questions/generate', data),
  createQuestion: (data) => apiClient.post('/questions', data),
  deleteQuestion: (id) => apiClient.delete(`/questions/${id}`),
};

// Response APIs
export const responseAPI = {
  submitAnswer: (data) => apiClient.post('/responses/submit', data),
  evaluateAnswer: (responseId) => apiClient.post(`/responses/evaluate/${responseId}`),
  getUserResponses: (params = {}) => apiClient.get('/responses/user', { params }),
  getResponse: (id) => apiClient.get(`/responses/${id}`),
};

// User APIs
export const userAPI = {
  getUserProfile: () => apiClient.get('/users/profile'),
  updateUserProfile: (data) => apiClient.put('/users/profile', data),
  getUserStats: () => apiClient.get('/users/stats'),
};

export default apiClient;
