import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor for handling errors (optional)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle specific error codes here if needed
    return Promise.reject(error);
  }
);

export default api;
