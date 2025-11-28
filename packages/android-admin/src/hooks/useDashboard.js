import { useState, useEffect, useCallback } from 'react';
import { dashboardAPI } from '../services/api';

/**
 * Custom hook for dashboard statistics and recent activity
 */
export const useDashboard = () => {
  const [stats, setStats] = useState({
    totalExpenses: 0,
    pendingExpenses: 0,
    totalJourneys: 0,
    activeUsers: 0,
  });
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch dashboard statistics
  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await dashboardAPI.getStats();
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch dashboard stats');
      console.error('Error fetching dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch recent activity
  const fetchRecentActivity = useCallback(async () => {
    try {
      const response = await dashboardAPI.getRecentActivity();
      if (response.data.success) {
        setRecentActivity(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching recent activity:', err);
    }
  }, []);

  // Refresh all dashboard data
  const refresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchStats(), fetchRecentActivity()]);
    setRefreshing(false);
  }, [fetchStats, fetchRecentActivity]);

  // Initial fetch
  useEffect(() => {
    fetchStats();
    fetchRecentActivity();
  }, [fetchStats, fetchRecentActivity]);

  return {
    stats,
    recentActivity,
    loading,
    error,
    refreshing,
    refresh,
    fetchStats,
    fetchRecentActivity,
  };
};

export default useDashboard;

