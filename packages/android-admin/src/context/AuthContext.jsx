/**
 * Authentication Context for Android Admin
 * Manages global authentication state with role-based access control
 */

import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import axios from 'axios';
import { authAPI } from '../services/api';

// Create Auth Context
const AuthContext = createContext(null);

/**
 * Custom hook to use auth context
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
 */
export const AuthProvider = ({ children }) => {
  console.log('AuthProvider: Initializing auth provider');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  /**
    * Initialize auth state from SecureStore on mount
    */
   useEffect(() => {
     console.log('AuthProvider: Starting auth initialization');
     const initializeAuth = async () => {
       try {
        const storedToken = await SecureStore.getItemAsync('authToken');
        const storedUser = await SecureStore.getItemAsync('userData');

        if (storedToken && storedUser) {
          const parsedUser = JSON.parse(storedUser);
          
          // Verify user is admin or superadmin
          if (parsedUser.role === 'admin' || parsedUser.role === 'superadmin') {
            setToken(storedToken);
            setUser(parsedUser);
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;
          } else {
            // Clear invalid credentials
            await SecureStore.deleteItemAsync('authToken');
            await SecureStore.deleteItemAsync('userData');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear invalid data
        await SecureStore.deleteItemAsync('authToken');
        await SecureStore.deleteItemAsync('userData');
      } finally {
        console.log('AuthProvider: Auth initialization complete');
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login function with role-based access control
   * CRITICAL: Only allows admin and superadmin roles
   */
  const login = async (email, password) => {
    try {
      setIsLoading(true);

      const response = await authAPI.login(email, password);

      if (response.data.success) {
        const { accessToken: newToken, user: newUser } = response.data.data;

        // CRITICAL: Check user role - only admin and superadmin allowed
        if (newUser.role !== 'admin' && newUser.role !== 'superadmin') {
          throw new Error('Access restricted to admin users');
        }

        // Store in state
        setToken(newToken);
        setUser(newUser);

        // Store in SecureStore
        await SecureStore.setItemAsync('authToken', newToken);
        await SecureStore.setItemAsync('userData', JSON.stringify(newUser));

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
   */
  const logout = async () => {
    try {
      // Call logout API
      await authAPI.logout();
    } catch (error) {
      console.warn('Logout API call failed:', error);
    }

    // Clear state
    setToken(null);
    setUser(null);

    // Clear SecureStore
    await SecureStore.deleteItemAsync('authToken');
    await SecureStore.deleteItemAsync('userData');

    // Clear axios default header
    delete axios.defaults.headers.common['Authorization'];
  };

  /**
   * Update user data
   */
  const updateUser = async (updatedUser) => {
    setUser(updatedUser);
    await SecureStore.setItemAsync('userData', JSON.stringify(updatedUser));
  };

  /**
   * Check if user is authenticated
   */
  const isAuthenticated = () => {
    return !!token && !!user;
  };

  /**
   * Check if user is admin
   */
  const isAdmin = () => {
    return user?.role === 'admin';
  };

  /**
   * Check if user is super admin
   */
  const isSuperAdmin = () => {
    return user?.role === 'superadmin';
  };

  /**
   * Check if user is admin or super admin
   */
  const isAdminOrSuperAdmin = () => {
    return user?.role === 'admin' || user?.role === 'superadmin';
  };

  /**
   * Get user role
   */
  const getUserRole = () => {
    return user?.role || null;
  };

  const value = {
    user,
    token,
    isLoading,
    login,
    logout,
    updateUser,
    isAuthenticated,
    isAdmin,
    isSuperAdmin,
    isAdminOrSuperAdmin,
    getUserRole
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

