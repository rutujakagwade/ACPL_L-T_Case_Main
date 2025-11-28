import { useState, useEffect, useCallback } from 'react';
import { expenseAPI } from '../services/api';

/**
 * Custom hook for expense management operations
 */
export const useExpenses = (initialStatus = 'all') => {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState(initialStatus);

  // Fetch expenses with optional status filter
  const fetchExpenses = useCallback(async (filterStatus = status) => {
    try {
      setLoading(true);
      setError(null);
      const response = await expenseAPI.getExpenses({ status: filterStatus });
      if (response.data.success) {
        setExpenses(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch expenses');
      console.error('Error fetching expenses:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [status]);

  // Refresh expenses (for pull-to-refresh)
  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchExpenses();
  }, [fetchExpenses]);

  // Change status filter
  const changeStatusFilter = useCallback((newStatus) => {
    setStatus(newStatus);
    fetchExpenses(newStatus);
  }, [fetchExpenses]);

  // Get expense by ID
  const getExpenseById = useCallback(async (expenseId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await expenseAPI.getExpenseById(expenseId);
      if (response.data.success) {
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch expense');
      console.error('Error fetching expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Approve expense
  const approveExpense = useCallback(async (expenseId, remarks = '') => {
    try {
      setLoading(true);
      setError(null);
      const response = await expenseAPI.approveExpense(expenseId, remarks);
      if (response.data.success) {
        // Optimistic update
        setExpenses(prev => prev.map(e => 
          e._id === expenseId ? { ...e, status: 'approved', remarks } : e
        ));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve expense');
      console.error('Error approving expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject expense
  const rejectExpense = useCallback(async (expenseId, remarks = '') => {
    try {
      setLoading(true);
      setError(null);
      const response = await expenseAPI.rejectExpense(expenseId, remarks);
      if (response.data.success) {
        // Optimistic update
        setExpenses(prev => prev.map(e => 
          e._id === expenseId ? { ...e, status: 'rejected', remarks } : e
        ));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject expense');
      console.error('Error rejecting expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete expense
  const deleteExpense = useCallback(async (expenseId) => {
    try {
      setLoading(true);
      setError(null);
      await expenseAPI.deleteExpense(expenseId);
      // Optimistic update
      setExpenses(prev => prev.filter(e => e._id !== expenseId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete expense');
      console.error('Error deleting expense:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pending expenses count
  const getPendingCount = useCallback(() => {
    return expenses.filter(e => e.status === 'pending').length;
  }, [expenses]);

  // Initial fetch
  useEffect(() => {
    fetchExpenses();
  }, [fetchExpenses]);

  return {
    expenses,
    loading,
    error,
    refreshing,
    status,
    refresh,
    fetchExpenses,
    changeStatusFilter,
    getExpenseById,
    approveExpense,
    rejectExpense,
    deleteExpense,
    getPendingCount,
  };
};

export default useExpenses;

