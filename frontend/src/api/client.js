import axios from 'axios';

const api = axios.create({
  baseURL:
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) ||
    'http://localhost:5000/api',
});

// Attach Authorization header if token exists in localStorage
api.interceptors.request.use(
  (config) => {
    const savedUser =
      typeof localStorage !== 'undefined'
        ? localStorage.getItem('estateUser')
        : null;
    const user = JSON.parse(savedUser || 'null');
    if (user?.token) {
      config.headers.Authorization = `Bearer ${user.token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;