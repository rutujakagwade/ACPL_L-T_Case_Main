/**
 * API Service for Android Admin
 * Centralized API client for all backend communication
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_CONFIG } from '../constants/config';

// API Base URL from config
const API_BASE_URL = API_CONFIG.BASE_URL;

// Create axios instance
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      await SecureStore.deleteItemAsync('authToken');
      await SecureStore.deleteItemAsync('userData');
    }
    return Promise.reject(error);
  }
);

/**
 * Authentication API
 */
export const authAPI = {
  login: (email, password) => {
    return apiClient.post('/auth/login', { email, password });
  },
  
  logout: () => {
    return apiClient.post('/auth/logout');
  },
  
  register: (userData) => {
    return apiClient.post('/auth/register', userData);
  },
};

/**
 * User Management API
 */
export const userAPI = {
  getUsers: (params) => {
    return apiClient.get('/users', { params });
  },
  
  getUserById: (userId) => {
    return apiClient.get(`/users/${userId}`);
  },
  
  createUser: (userData) => {
    return apiClient.post('/users', userData);
  },
  
  updateUser: (userId, userData) => {
    return apiClient.put(`/users/${userId}`, userData);
  },
  
  deleteUser: (userId) => {
    return apiClient.delete(`/users/${userId}`);
  },
  
  updateUserStatus: (userId, status) => {
    return apiClient.patch(`/users/${userId}/status`, { status });
  },
  
  updateUserBalance: (userId, amount, operation) => {
    return apiClient.patch(`/users/${userId}/balance`, { amount, operation });
  },
};

/**
 * Expense API
 */
export const expenseAPI = {
  getExpenses: (params) => {
    return apiClient.get('/expenses', { params });
  },
  
  getExpenseById: (expenseId) => {
    return apiClient.get(`/expenses/${expenseId}`);
  },
  
  approveExpense: (expenseId, data) => {
    return apiClient.patch(`/expenses/${expenseId}/approve`, data);
  },
  
  rejectExpense: (expenseId, data) => {
    return apiClient.patch(`/expenses/${expenseId}/reject`, data);
  },
  
  deleteExpense: (expenseId) => {
    return apiClient.delete(`/expenses/${expenseId}`);
  },
};

/**
 * Journey API
 */
export const journeyAPI = {
  getJourneys: (params) => {
    return apiClient.get('/journeys', { params });
  },
  
  getJourneyById: (journeyId) => {
    return apiClient.get(`/journeys/${journeyId}`);
  },
  
  approveJourney: (journeyId, data) => {
    return apiClient.patch(`/journeys/${journeyId}/approve`, data);
  },
  
  rejectJourney: (journeyId, data) => {
    return apiClient.patch(`/journeys/${journeyId}/reject`, data);
  },
  
  deleteJourney: (journeyId) => {
    return apiClient.delete(`/journeys/${journeyId}`);
  },
};

/**
 * Dashboard API
 */
export const dashboardAPI = {
  getStats: () => {
    return apiClient.get('/dashboard/stats');
  },

  getRecentActivity: () => {
    return apiClient.get('/dashboard/recent-activity');
  },
};

/**
 * Reports API
 */
export const reportsAPI = {
  generateReport: (params) => {
    return apiClient.get('/reports/expense-report', {
      params,
      responseType: 'blob'
    });
  },
};

/**
 * Settings API
 */
export const settingsAPI = {
  getSettings: () => {
    return apiClient.get('/settings');
  },

  updateSettings: (settings) => {
    return apiClient.put('/settings', settings);
  },

  initializeSettings: () => {
    return apiClient.post('/settings/initialize');
  },
};

/**
 * Audit Logs API
 */
export const auditAPI = {
  getAuditLogs: (params) => {
    return apiClient.get('/audit', { params });
  },
};

export default apiClient;

