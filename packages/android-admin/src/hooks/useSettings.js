import { useState, useEffect, useCallback } from 'react';
import { settingsAPI } from '../services/api';

/**
 * Custom hook for admin settings management
 */
export const useSettings = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch settings
  const fetchSettings = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await settingsAPI.getSettings();
      if (response.data.success) {
        setSettings(response.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch settings');
      console.error('Error fetching settings:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  // Refresh settings (for pull-to-refresh)
  const refresh = useCallback(() => {
    setRefreshing(true);
    fetchSettings();
  }, [fetchSettings]);

  // Update settings
  const updateSettings = useCallback(async (newSettings) => {
    try {
      setSaving(true);
      setError(null);

      // Validate settings
      if (newSettings.ratePerKm !== undefined && newSettings.ratePerKm < 0) {
        throw new Error('Rate per KM must be a positive number');
      }

      if (newSettings.costPerMachineVisit !== undefined && newSettings.costPerMachineVisit < 0) {
        throw new Error('Cost per machine visit must be a positive number');
      }

      const response = await settingsAPI.updateSettings(newSettings);
      if (response.data.success) {
        // Optimistic update
        setSettings(response.data.data);
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to update settings');
      console.error('Error updating settings:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  // Update rate per KM
  const updateRatePerKm = useCallback(async (ratePerKm) => {
    return updateSettings({ ratePerKm: parseFloat(ratePerKm) });
  }, [updateSettings]);

  // Update cost per machine visit
  const updateCostPerMachineVisit = useCallback(async (costPerMachineVisit) => {
    return updateSettings({ costPerMachineVisit: parseFloat(costPerMachineVisit) });
  }, [updateSettings]);

  // Initialize settings (if not exists)
  const initializeSettings = useCallback(async (defaultSettings) => {
    try {
      setSaving(true);
      setError(null);
      const response = await settingsAPI.initializeSettings(defaultSettings);
      if (response.data.success) {
        setSettings(response.data.data);
        return response.data.data;
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to initialize settings');
      console.error('Error initializing settings:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Initial fetch
  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  return {
    settings,
    loading,
    error,
    refreshing,
    saving,
    refresh,
    fetchSettings,
    updateSettings,
    updateRatePerKm,
    updateCostPerMachineVisit,
    initializeSettings,
    clearError,
  };
};

export default useSettings;

