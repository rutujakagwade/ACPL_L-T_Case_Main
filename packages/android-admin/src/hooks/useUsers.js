import { useState, useEffect, useCallback } from 'react';
import { userAPI } from '../services/api';

/**
 * Custom hook for user management operations
 */
export const useUsers = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch all users
  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.getUsers();
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch users');
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Refresh users (for pull-to-refresh)
  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchUsers();
  }, [fetchUsers]);

  // Get user by ID
  const getUserById = useCallback(async (userId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.getUserById(userId);
      if (response.data.success) {
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch user');
      console.error('Error fetching user:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Create new user
  const createUser = useCallback(async (userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.createUser(userData);
      if (response.data.success) {
        // Optimistic update
        setUsers(prev => [...prev, response.data.data]);
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create user');
      console.error('Error creating user:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user
  const updateUser = useCallback(async (userId, userData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.updateUser(userId, userData);
      if (response.data.success) {
        // Optimistic update
        setUsers(prev => prev.map(u => u._id === userId ? response.data.data : u));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user');
      console.error('Error updating user:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete user
  const deleteUser = useCallback(async (userId) => {
    try {
      setLoading(true);
      setError(null);
      await userAPI.deleteUser(userId);
      // Optimistic update
      setUsers(prev => prev.filter(u => u._id !== userId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user');
      console.error('Error deleting user:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user status
  const updateUserStatus = useCallback(async (userId, status) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.updateUserStatus(userId, status);
      if (response.data.success) {
        // Optimistic update
        setUsers(prev => prev.map(u => u._id === userId ? { ...u, status } : u));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user status');
      console.error('Error updating user status:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Update user balance
  const updateUserBalance = useCallback(async (userId, amount, operation) => {
    try {
      setLoading(true);
      setError(null);
      const response = await userAPI.updateUserBalance(userId, amount, operation);
      if (response.data.success) {
        // Optimistic update
        setUsers(prev => prev.map(u => u._id === userId ? response.data.data : u));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update user balance');
      console.error('Error updating user balance:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  return {
    users,
    loading,
    error,
    refreshing,
    refresh,
    fetchUsers,
    getUserById,
    createUser,
    updateUser,
    deleteUser,
    updateUserStatus,
    updateUserBalance,
  };
};

export default useUsers;

