/**
 * API Service
 * Configures axios instance with interceptors for authentication and error handling
 */

import axios from 'axios';

// Get API URL from environment variable
const API_URL = import.meta.env.VITE_API_URL || '/api';

console.log('Using hardcoded API_URL:', API_URL);

// Create axios instance with base configuration
const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  },
  timeout: 30000 // 30 seconds
});

console.log('Axios baseURL set to:', api.defaults.baseURL);

/**
 * Request Interceptor
 * Adds Authorization header to all requests if token exists
 */
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token');
    
    // Add Authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log request in development
    if (import.meta.env.DEV) {
      console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`, config.data);
    }

    return config;
  },
  (error) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Handles common response scenarios and errors
 */
api.interceptors.response.use(
  (response) => {
    // Log response in development
    if (import.meta.env.DEV) {
      console.log(`[API Response] ${response.config.method.toUpperCase()} ${response.config.url}`, response.data);
    }

    return response;
  },
  (error) => {
    // Log error in development
    if (import.meta.env.DEV) {
      console.error('[API Response Error]', error.response || error);
    }

    // Handle specific error cases
    if (error.response) {
      const { status, data } = error.response;

      switch (status) {
        case 401:
          // Unauthorized - clear auth and redirect to login
          console.warn('Unauthorized access - logging out');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          delete axios.defaults.headers.common['Authorization'];
          
          // Redirect to login if not already there
          if (window.location.pathname !== '/login') {
            window.location.href = '/login';
          }
          break;

        case 403:
          // Forbidden - user doesn't have permission
          console.warn('Access forbidden:', data.message);
          break;

        case 404:
          // Not found
          console.warn('Resource not found:', data.message);
          break;

        case 500:
          // Server error
          console.error('Server error:', data.message);
          break;

        default:
           console.error(`Error ${status}:`, data.message);
           if (data.errors) {
             console.error('Validation errors:', data.errors);
           }
      }

      // Return error with response data
      return Promise.reject(data);
    } else if (error.request) {
      // Request was made but no response received
      console.error('No response received:', error.request);
      return Promise.reject({
        success: false,
        message: 'No response from server. Please check your connection.'
      });
    } else {
      // Something else happened
      console.error('Request setup error:', error.message);
      return Promise.reject({
        success: false,
        message: error.message || 'An unexpected error occurred'
      });
    }
  }
);

/**
 * API Methods
 * Convenience methods for common API operations
 */

/**
 * Authentication APIs
 */
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  logout: () => api.post('/auth/logout')
};

/**
 * Employee APIs
 */
export const employeeAPI = {
  getAll: (params) => api.get('/employees', { params }),
  getById: (id) => api.get(`/employees/${id}`),
  create: (data) => api.post('/employees', data),
  update: (id, data) => api.put(`/employees/${id}`, data),
  updatePassword: (id, data) => api.put(`/employees/${id}/password`, data),
  resetPassword: (id) => api.post(`/employees/${id}/reset-password`),
  delete: (id) => api.delete(`/employees/${id}`)
};

/**
 * Expense APIs
 */
export const expenseAPI = {
  getAll: (params) => api.get('/expenses', { params }),
  getById: (id) => api.get(`/expenses/${id}`),
  create: (data) => api.post('/expenses', data),
  update: (id, data) => api.put(`/expenses/${id}`, data),
  approve: (id, data) => api.post(`/expenses/${id}/approve`, data),
  reject: (id, data) => api.post(`/expenses/${id}/reject`, data),
  bulkApprove: (data) => api.post('/expenses/bulk-approve', data),
  getJourneyTotal: (journeyId, includeExpenseId) => api.get(`/expenses/journey/${journeyId}/total`, {
    params: includeExpenseId ? { includeExpenseId } : {}
  })
};

/**
 * Advance APIs
 */
export const advanceAPI = {
  getAll: (params) => api.get('/advances', { params }),
  getById: (id) => api.get(`/advances/${id}`),
  getUserHistory: (userId) => api.get(`/advances/user/${userId}`),
  create: (data) => api.post('/advances', data)
};

/**
 * Dashboard APIs
 */
export const dashboardAPI = {
  getAdminDashboard: () => api.get('/dashboard/admin'),
  getUserDashboard: (userId) => api.get(`/dashboard/user/${userId}`),
  getMonthlySummary: (userId, year, month) => api.get(`/dashboard/monthly/${userId}/${year}/${month}`)
};

/**
 * Settings APIs
 */
export const settingsAPI = {
  getAll: () => api.get('/settings'),
  getByKey: (key) => api.get(`/settings/${key}`),
  update: (key, data) => api.put(`/settings/${key}`, data)
};

/**
 * Upload APIs
 */
export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/uploads/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
  }
};

// Export configured axios instance as default
export default api;

