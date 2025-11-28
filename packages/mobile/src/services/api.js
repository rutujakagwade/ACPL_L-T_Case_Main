/**
 * API Service for FieldX Mobile App
 * Handles all HTTP requests to the backend server
 */

import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import Constants from 'expo-constants';

// Base URL - Local development server (change to VPS for production)
// Prefer Expo config values, then process.env and finally fallback to localhost.
const API_BASE_URL =
  Constants.expoConfig?.extra?.EXPO_PUBLIC_API_URL ||
  process.env.EXPO_PUBLIC_API_URL ||
  // 'http://localhost:5000/api';
  'http://72.61.227.176:5001/api';

// Log the API URL for debugging
console.log('API Base URL:', API_BASE_URL);

/**
 * Create axios instance with default configuration
 */
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Request interceptor to add auth token
 */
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

/**
 * Response interceptor for error handling
 */
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid - clear auth data
      try {
        await SecureStore.deleteItemAsync('authToken');
        await SecureStore.deleteItemAsync('userData');
      } catch (err) {
        console.error('Error clearing auth data:', err);
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Authentication API
 */
export const authAPI = {
  /**
    * Login user
    * @param {string} email - User email
    * @param {string} password - User password
    * @returns {Promise} Response with token and user data
    */
  login: async (email, password) => {
    const response = await apiClient.post('/auth/login', { email, password });
    return response.data;
  },

  /**
    * Register new user
    * @param {Object} userData - User registration data
    * @returns {Promise} Response with token and user data
    */
  register: async (userData) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  /**
   * Logout user
   * @returns {Promise} Logout response
   */
  logout: async () => {
    const response = await apiClient.post('/auth/logout');
    return response.data;
  },

  /**
   * Get current user profile
   * @returns {Promise} User profile data
   */
  getProfile: async () => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },

  /**
   * Update current user profile
   * @param {Object} profileData - Profile data to update
   * @returns {Promise} Updated profile response
   */
  updateProfile: async (profileData) => {
    const response = await apiClient.put('/auth/profile', profileData);
    return response.data;
  },
};

/**
 * Journey API
 */
export const journeyAPI = {
  /**
   * Start a new journey
   * @param {Object} data - Journey start data
   * @returns {Promise} Created journey
   */
  startJourney: async (data) => {
    const response = await apiClient.post('/journeys/start', data);
    return response.data;
  },

  /**
   * End a journey
   * @param {string} journeyId - Journey ID
   * @param {Object} data - Journey end data
   * @returns {Promise} Updated journey
   */
  endJourney: async (journeyId, data) => {
    const response = await apiClient.put(`/journeys/${journeyId}/end`, data);
    return response.data;
  },

  /**
   * Cancel a journey
   * @param {string} journeyId - Journey ID
   * @param {Object} data - Cancellation data
   * @returns {Promise} Cancelled journey
   */
  cancelJourney: async (journeyId, data = {}) => {
    const response = await apiClient.put(`/journeys/${journeyId}/cancel`, data);
    return response.data;
  },

  /**
   * Get active journey for current user
   * @returns {Promise} Active journey or null
   */
  getActiveJourney: async () => {
    const response = await apiClient.get('/journeys/active');
    return response.data;
  },

  /**
   * Get active journeys for current user
   * @returns {Promise} List of active journeys
   */
  getActiveJourneys: async () => {
    // First try to get all active journeys
    try {
      const response = await apiClient.get('/journeys?status=active&limit=10');
      // Handle both response structures
      if (response.data.journeys) {
        // Direct structure: { journeys: [...] }
        return {
          success: true,
          data: {
            journeys: response.data.journeys,
            pagination: response.data.pagination || { total: response.data.journeys.length },
            stats: response.data.stats || { totalJourneys: response.data.journeys.length }
          }
        };
      } else if (response.data.data && response.data.data.journeys) {
        // Nested structure: { data: { journeys: [...] } }
        return response.data;
      } else {
        // Empty response
        return {
          success: true,
          data: {
            journeys: [],
            pagination: { total: 0 },
            stats: { totalJourneys: 0 }
          }
        };
      }
    } catch (error) {
      // Fallback to single active journey endpoint
      console.log('Falling back to single active journey endpoint');
      try {
        const response = await apiClient.get('/journeys/active');
        // Convert single journey response to list format
        return {
          success: response.data.success,
          data: {
            journeys: response.data.data && response.data.data.journey ? [response.data.data.journey] : [],
            pagination: { total: response.data.data && response.data.data.journey ? 1 : 0 },
            stats: { totalJourneys: response.data.data && response.data.data.journey ? 1 : 0 }
          }
        };
      } catch (fallbackError) {
        console.error('Both journey endpoints failed:', fallbackError);
        return {
          success: false,
          data: {
            journeys: [],
            pagination: { total: 0 },
            stats: { totalJourneys: 0 }
          }
        };
      }
    }
  },

  /**
   * Get user's journeys
   * @param {Object} params - Query parameters
   * @returns {Promise} List of journeys
   */
  getJourneys: async (params = {}) => {
    const response = await apiClient.get('/journeys', { params });
    return response.data;
  },
};

/**
 * Expense API
 */
export const expenseAPI = {
  /**
   * Create a new expense
   * @param {Object} data - Expense data
   * @returns {Promise} Created expense
   */
  create: async (data) => {
    const response = await apiClient.post('/expenses', data);
    return response.data;
  },

  /**
   * Get user's expenses
   * @param {Object} params - Query parameters
   * @returns {Promise} List of expenses
   */
  getExpenses: async (params = {}) => {
    const response = await apiClient.get('/expenses', { params });
    return response.data;
  },

  /**
   * Get expense by ID
   * @param {string} id - Expense ID
   * @returns {Promise} Expense details
   */
  getById: async (id) => {
    const response = await apiClient.get(`/expenses/${id}`);
    return response.data;
  },

  /**
   * Update expense
   * @param {string} id - Expense ID
   * @param {Object} data - Updated expense data
   * @returns {Promise} Updated expense
   */
  updateExpense: async (id, data) => {
    const response = await apiClient.put(`/expenses/${id}`, data);
    return response.data;
  },
};

/**
 * Upload API
 */
export const uploadAPI = {
  /**
   * Upload file
   * @param {Object} file - File object with uri, name, type
   * @returns {Promise} Upload response with URL
   */
  uploadFile: async (file) => {
    const formData = new FormData();
    formData.append('file', {
      uri: file.uri,
      name: file.name,
      type: file.type,
    });

    const response = await apiClient.post('/uploads', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};

export default apiClient;

