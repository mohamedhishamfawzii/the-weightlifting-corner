import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('twc_athlete_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('twc_athlete_token');
      localStorage.removeItem('twc_athlete_user');
      window.location.href = '/athlete/login';
    }
    return Promise.reject(error);
  }
);

export default api;
