import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 20000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sportssphere_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;
      if (localStorage.getItem('sportssphere_token')) {
        localStorage.removeItem('sportssphere_token');
        localStorage.removeItem('sportssphere_user');
        window.dispatchEvent(new Event('sportssphere:unauthorized'));
      }
      if (currentPath.startsWith('/admin') || currentPath === '/checkout' || currentPath === '/orders' || currentPath === '/profile') {
        // ProtectedRoute handles redirect cleanly via auth state
      }
    }
    return Promise.reject(error);
  }
);

export default api;
