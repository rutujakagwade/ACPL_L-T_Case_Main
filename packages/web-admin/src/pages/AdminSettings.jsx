import React, { useState, useEffect } from 'react';
import { settingsAPI } from '../services/api';
import './AdminSettings.css';

const AdminSettings = () => {
  const [settings, setSettings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editedValues, setEditedValues] = useState({});

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await settingsAPI.getAll();
      
      if (response.data.success) {
        setSettings(response.data.data);
        
        // Initialize edited values
        const initialValues = {};
        response.data.data.forEach(setting => {
          initialValues[setting.key] = setting.value;
        });
        setEditedValues(initialValues);
      }
    } catch (err) {
      console.error('Error fetching settings:', err);
      setError(err.response?.data?.message || 'Failed to load settings');
    } finally {
      setLoading(false);
    }
  };

  const handleValueChange = (key, value) => {
    setEditedValues(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = async (setting) => {
    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const newValue = editedValues[setting.key];

      // Validate value
      if (setting.type === 'number') {
        const numValue = Number(newValue);
        if (isNaN(numValue)) {
          setError('Please enter a valid number');
          return;
        }
        if (setting.validation?.min !== undefined && numValue < setting.validation.min) {
          setError(`Value must be at least ${setting.validation.min}`);
          return;
        }
        if (setting.validation?.max !== undefined && numValue > setting.validation.max) {
          setError(`Value cannot exceed ${setting.validation.max}`);
          return;
        }
      }

      const response = await settingsAPI.update(setting.key, {
        value: setting.type === 'number' ? Number(newValue) : newValue
      });

      if (response.data.success) {
        setSuccess(`${setting.label} updated successfully!`);
        fetchSettings(); // Refresh settings
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      console.error('Error updating setting:', err);
      setError(err.response?.data?.message || 'Failed to update setting');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = (setting) => {
    setEditedValues(prev => ({
      ...prev,
      [setting.key]: setting.value
    }));
  };

  const hasChanges = (setting) => {
    return editedValues[setting.key] !== setting.value;
  };

  if (loading) {
    return (
      <div className="admin-settings-page">
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-settings-page">
      <div className="page-header">
        <h1>System Settings</h1>
        <p className="subtitle">Configure system-wide settings and rates</p>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          <span>{error}</span>
          <button className="alert-close" onClick={() => setError('')}>×</button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✓</span>
          <span>{success}</span>
          <button className="alert-close" onClick={() => setSuccess('')}>×</button>
        </div>
      )}

      <div className="settings-container">
        {settings.length === 0 ? (
          <div className="empty-state">
            <p>No settings available</p>
          </div>
        ) : (
          settings.map(setting => (
            <div key={setting.key} className="setting-card">
              <div className="setting-header">
                <h3>{setting.label}</h3>
                {setting.description && (
                  <p className="setting-description">{setting.description}</p>
                )}
              </div>

              <div className="setting-body">
                <div className="setting-input-group">
                  <label htmlFor={setting.key}>
                    Current Value:
                  </label>
                  <div className="input-with-actions">
                    <input
                      type={setting.type === 'number' ? 'number' : 'text'}
                      id={setting.key}
                      value={editedValues[setting.key] || ''}
                      onChange={(e) => handleValueChange(setting.key, e.target.value)}
                      disabled={!setting.isEditable || saving}
                      min={setting.validation?.min}
                      max={setting.validation?.max}
                      step={setting.type === 'number' ? '0.01' : undefined}
                    />
                    {setting.type === 'number' && setting.key === 'RATE_PER_KM' && (
                      <span className="input-suffix">₹ per km</span>
                    )}
                    {setting.type === 'number' && setting.key === 'COST_PER_MACHINE_VISIT' && (
                      <span className="input-suffix">₹ per machine</span>
                    )}
                  </div>
                  {setting.validation && (
                    <p className="validation-hint">
                      {setting.validation.min !== undefined && setting.validation.max !== undefined
                        ? `Value must be between ${setting.validation.min} and ${setting.validation.max}`
                        : setting.validation.min !== undefined
                        ? `Minimum value: ${setting.validation.min}`
                        : setting.validation.max !== undefined
                        ? `Maximum value: ${setting.validation.max}`
                        : ''}
                    </p>
                  )}
                </div>

                <div className="setting-actions">
                  {hasChanges(setting) && (
                    <>
                      <button
                        className="btn btn-secondary"
                        onClick={() => handleReset(setting)}
                        disabled={saving}
                      >
                        Reset
                      </button>
                      <button
                        className="btn btn-primary"
                        onClick={() => handleSave(setting)}
                        disabled={saving || !setting.isEditable}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {setting.updatedBy && (
                <div className="setting-footer">
                  <p className="last-updated">
                    Last updated: {new Date(setting.updatedAt).toLocaleString()} by {setting.updatedBy.name}
                  </p>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="info-panel">
        <h3>ℹ️ About Settings</h3>
        <ul>
          <li><strong>Rate per KM:</strong> This rate is used to calculate petrol expenses based on distance traveled.</li>
          <li><strong>Cost per Machine Visit:</strong> This cost is automatically applied when a journey is marked as a machine visit.</li>
          <li>Changes take effect immediately across the system.</li>
          <li>All changes are logged for audit purposes.</li>
        </ul>
      </div>
    </div>
  );
};

export default AdminSettings;

