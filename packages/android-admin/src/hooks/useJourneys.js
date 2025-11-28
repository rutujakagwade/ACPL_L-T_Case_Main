import { useState, useEffect, useCallback } from 'react';
import { journeyAPI } from '../services/api';

/**
 * Custom hook for journey management operations
 */
export const useJourneys = (initialStatus = 'all') => {
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [status, setStatus] = useState(initialStatus);

  // Fetch journeys with optional status filter
  const fetchJourneys = useCallback(async (filterStatus = status) => {
    try {
      setLoading(true);
      setError(null);
      const response = await journeyAPI.getJourneys({ status: filterStatus });
      if (response.data.success) {
        setJourneys(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch journeys');
      console.error('Error fetching journeys:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [status]);

  // Refresh journeys (for pull-to-refresh)
  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchJourneys();
  }, [fetchJourneys]);

  // Change status filter
  const changeStatusFilter = useCallback((newStatus) => {
    setStatus(newStatus);
    fetchJourneys(newStatus);
  }, [fetchJourneys]);

  // Get journey by ID
  const getJourneyById = useCallback(async (journeyId) => {
    try {
      setLoading(true);
      setError(null);
      const response = await journeyAPI.getJourneyById(journeyId);
      if (response.data.success) {
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch journey');
      console.error('Error fetching journey:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Approve journey
  const approveJourney = useCallback(async (journeyId, remarks = '') => {
    try {
      setLoading(true);
      setError(null);
      const response = await journeyAPI.approveJourney(journeyId, remarks);
      if (response.data.success) {
        // Optimistic update
        setJourneys(prev => prev.map(j => 
          j._id === journeyId ? { ...j, status: 'approved', remarks } : j
        ));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to approve journey');
      console.error('Error approving journey:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Reject journey
  const rejectJourney = useCallback(async (journeyId, remarks = '') => {
    try {
      setLoading(true);
      setError(null);
      const response = await journeyAPI.rejectJourney(journeyId, remarks);
      if (response.data.success) {
        // Optimistic update
        setJourneys(prev => prev.map(j => 
          j._id === journeyId ? { ...j, status: 'rejected', remarks } : j
        ));
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reject journey');
      console.error('Error rejecting journey:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete journey
  const deleteJourney = useCallback(async (journeyId) => {
    try {
      setLoading(true);
      setError(null);
      await journeyAPI.deleteJourney(journeyId);
      // Optimistic update
      setJourneys(prev => prev.filter(j => j._id !== journeyId));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete journey');
      console.error('Error deleting journey:', err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Get pending journeys count
  const getPendingCount = useCallback(() => {
    return journeys.filter(j => j.status === 'pending').length;
  }, [journeys]);

  // Initial fetch
  useEffect(() => {
    fetchJourneys();
  }, [fetchJourneys]);

  return {
    journeys,
    loading,
    error,
    refreshing,
    status,
    refresh,
    fetchJourneys,
    changeStatusFilter,
    getJourneyById,
    approveJourney,
    rejectJourney,
    deleteJourney,
    getPendingCount,
  };
};

export default useJourneys;

