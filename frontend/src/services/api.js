import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.PROD ? '/_backend' : '', // Routes through Vercel's backend service prefix in production
  headers: {
    'Content-Type': 'application/json'
  }
});

// Interceptor to inject JWT authentication header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth Service Endpoints
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/api/auth/login', { email, password });
    return response.data;
  },
  register: async (username, email, password) => {
    const response = await api.post('/api/auth/register', { username, email, password });
    return response.data;
  }
};

// Task Service Endpoints
export const taskService = {
  getTasks: async (params) => {
    const response = await api.get('/api/tasks', { params });
    return response.data;
  },
  createTask: async (taskData) => {
    const response = await api.post('/api/tasks', taskData);
    return response.data;
  },
  updateTask: async (id, taskData) => {
    const response = await api.put(`/api/tasks/${id}`, taskData);
    return response.data;
  },
  deleteTask: async (id) => {
    const response = await api.delete(`/api/tasks/${id}`);
    return response.data;
  },
  getStats: async () => {
    const response = await api.get('/api/tasks/stats');
    return response.data;
  }
};

export default api;
