import { useState, useEffect, useCallback } from 'react';
import { auditAPI } from '../services/api';

/**
 * Custom hook for audit log viewing and filtering
 */
export const useAuditLogs = (initialParams = {}) => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 50,
    total: 0,
    hasMore: false,
  });
  const [filters, setFilters] = useState({
    action: initialParams.action || null,
    startDate: initialParams.startDate || null,
    endDate: initialParams.endDate || null,
  });

  // Fetch audit logs
  const fetchLogs = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryParams = {
        page: params.page || pagination.page,
        limit: params.limit || pagination.limit,
        ...filters,
        ...params,
      };

      const response = await auditAPI.getAuditLogs(queryParams);
      if (response.data.success) {
        const { data, total, page, limit } = response.data;
        
        setLogs(data);
        setPagination({
          page,
          limit,
          total,
          hasMore: page * limit < total,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch audit logs');
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  // Refresh logs (for pull-to-refresh)
  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchLogs({ page: 1 });
  }, [fetchLogs]);

  // Load more logs (pagination)
  const loadMore = useCallback(() => {
    if (!loading && pagination.hasMore) {
      fetchLogs({ page: pagination.page + 1 });
    }
  }, [loading, pagination.hasMore, pagination.page, fetchLogs]);

  // Filter by action
  const filterByAction = useCallback((action) => {
    setFilters(prev => ({ ...prev, action }));
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Filter by date range
  const filterByDateRange = useCallback((startDate, endDate) => {
    setFilters(prev => ({ ...prev, startDate, endDate }));
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      action: null,
      startDate: null,
      endDate: null,
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Search logs
  const searchLogs = useCallback(async (searchTerm) => {
    try {
      setLoading(true);
      setError(null);

      const response = await auditAPI.getAuditLogs({
        search: searchTerm,
        page: 1,
        limit: pagination.limit,
      });

      if (response.data.success) {
        const { data, total, page, limit } = response.data;
        
        setLogs(data);
        setPagination({
          page,
          limit,
          total,
          hasMore: page * limit < total,
        });
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to search audit logs');
      console.error('Error searching audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, [pagination.limit]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  return {
    logs,
    loading,
    error,
    refreshing,
    pagination,
    filters,
    refresh,
    fetchLogs,
    loadMore,
    filterByAction,
    filterByDateRange,
    clearFilters,
    searchLogs,
    clearError,
  };
};

export default useAuditLogs;

