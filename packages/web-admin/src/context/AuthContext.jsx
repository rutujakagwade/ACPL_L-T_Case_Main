/**
 * Authentication Context
 * Manages global authentication state for the web admin application
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import { authAPI } from '../services/api';

// Create Auth Context
const AuthContext = createContext(null);

/**
 * Custom hook to use auth context
 * @returns {Object} Auth context value
 */
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

/**
 * Auth Provider Component
 * Wraps the application and provides authentication state and methods
 */
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
   * Initialize auth state from localStorage on mount
   */
  useEffect(() => {
    const initializeAuth = () => {
      try {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          
          // Set axios default header
          axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear invalid data
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Register function
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Registration response
   * @throws {Error} Registration error
   */
  const register = async (userData) => {
    try {
      setIsLoading(true);

      const response = await authAPI.register(userData);

      if (response.data.success) {
        const { accessToken: newToken, user: newUser } = response.data.data;

        // Store in state
        setToken(newToken);
        setUser(newUser);

        // Store in localStorage
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));

        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        return response.data;
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error.response?.data || error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Login function
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Promise<Object>} Login response
   * @throws {Error} Login error
   */
  const login = async (email, password) => {
    try {
      setIsLoading(true);

      const response = await authAPI.login(email, password);

      if (response.data.success) {
        const { accessToken: newToken, user: newUser } = response.data.data;

        // Store in state
        setToken(newToken);
        setUser(newUser);

        // Store in localStorage
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));

        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;

        return response.data;
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error.response?.data || error;
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logout function
   * Clears all auth state and redirects to login
   */
  const logout = async () => {
    try {
      // Call logout API to invalidate server-side session
      await authAPI.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
      // Continue with client-side cleanup even if API call fails
    }

    // Clear state
    setToken(null);
    setUser(null);

    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Clear axios default header
    delete axios.defaults.headers.common['Authorization'];
  };

  /**
   * Update user data in context and localStorage
   * @param {Object} updatedUser - Updated user object
   */
  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  /**
   * Check if user is authenticated
   * @returns {boolean} True if user is authenticated
   */
  const isAuthenticated = () => {
    return !!token && !!user;
  };

  /**
   * Check if user is admin
   * @returns {boolean} True if user is admin
   */
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  /**
   * Check if user is super admin
   * @returns {boolean} True if user is super admin
   */
  const isSuperAdmin = () => {
    return user?.role === 'superadmin';
  };

  /**
   * Check if user is admin or super admin
   * @returns {boolean} True if user is admin or super admin
   */
  const isAdminOrSuperAdmin = () => {
    return user?.role === 'admin' || user?.role === 'superadmin';
  };

  /**
   * Check if user is regular user (field agent)
   * @returns {boolean} True if user is regular user
   */
  const isUser = () => {
    return user?.role === 'user';
  };

  /**
   * Get user role
   * @returns {string} User role
   */
  const getUserRole = () => {
    return user?.role || null;
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    isAdminOrSuperAdmin,
    isUser,
    getUserRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

