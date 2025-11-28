/**
 * Journeys Page Component
 * Displays all journeys with filtering and user details
 */

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import api, { employeeAPI } from '../services/api';
import './Journeys.css';

/**
 * Journeys Component
 * Shows all journey records with filtering
 */
function Journeys() {
   const { isAdminOrSuperAdmin } = useAuth();
  const [journeys, setJourneys] = useState([]);
  const [filteredJourneys, setFilteredJourneys] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: '',
    status: 'all'
  });

  /**
   * Fetch journeys and employees on component mount
   */
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Apply filters when journeys or filters change
   */
  useEffect(() => {
    applyFilters();
  }, [journeys, filters]);

  /**
   * Fetch journeys and employees from API
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching journeys...');
      const [journeysRes, employeesRes] = await Promise.all([
        api.get('/journeys'),
        employeeAPI.getAll()
      ]);

      console.log('Journeys response:', journeysRes.data);
      console.log('Employees response:', employeesRes.data);

      setJourneys(journeysRes.data?.data?.journeys || []);
      setEmployees(employeesRes.data?.data?.employees || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to load journeys');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Apply filters to journeys list
   */
  const applyFilters = () => {
    let filtered = [...journeys];

    // Filter by date range
    if (filters.startDate) {
      filtered = filtered.filter(journey =>
        new Date(journey.startTimestamp) >= new Date(filters.startDate)
      );
    }
    if (filters.endDate) {
      filtered = filtered.filter(journey =>
        new Date(journey.startTimestamp) <= new Date(filters.endDate)
      );
    }

    // Filter by employee
    if (filters.employeeId) {
      filtered = filtered.filter(journey =>
        journey.userId?._id === filters.employeeId
      );
    }

    // Filter by status
    if (filters.status && filters.status !== 'all') {
      filtered = filtered.filter(journey => journey.status === filters.status);
    }

    setFilteredJourneys(filtered);
  };

  /**
   * Handle filter change
   */
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Get status color class
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'active': return 'status-active';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return 'status-default';
    }
  };

  // Redirect if not admin or superadmin
  if (!isAdminOrSuperAdmin()) {
    return (
      <div className="page">
        <h1>Access Denied</h1>
        <p>You must be an admin to access this page.</p>
      </div>
    );
  }

  if (loading && journeys.length === 0) {
    return (
      <div className="page">
        <div className="loading">Loading journeys...</div>
      </div>
    );
  }

  return (
    <div className="journeys-page">
      <div className="page-header">
        <h1>Journey Records</h1>
        <p>View all journey tracking data by user</p>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <div className="filters-container">
        <div className="filter-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>End Date:</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Employee:</label>
          <select
            value={filters.employeeId}
            onChange={(e) => handleFilterChange('employeeId', e.target.value)}
          >
            <option value="">All Employees</option>
            {employees.map(emp => (
              <option key={emp._id} value={emp._id}>
                {emp.name} ({emp.email})
              </option>
            ))}
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Journeys Table */}
      <div className="table-container">
        {filteredJourneys.length === 0 ? (
          <div className="empty-state">
            <p>No journeys found matching the filters.</p>
          </div>
        ) : (
          <table className="journeys-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Start Time</th>
                <th>End Time</th>
                <th>Start Location</th>
                <th>End Location</th>
                <th>Distance (km)</th>
                <th>Duration</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredJourneys.map(journey => (
                <tr key={journey._id}>
                  <td>
                    <div className="employee-info">
                      <div className="employee-name">{journey.userId?.name || 'N/A'}</div>
                      <div className="employee-id">{journey.userId?.employeeId || ''}</div>
                    </div>
                  </td>
                  <td>{format(new Date(journey.startTimestamp), 'MMM dd, yyyy HH:mm')}</td>
                  <td>
                    {journey.endTimestamp
                      ? format(new Date(journey.endTimestamp), 'MMM dd, yyyy HH:mm')
                      : '-'
                    }
                  </td>
                  <td className="location-cell">
                    <div className="location-text">{journey.startAddress || 'N/A'}</div>
                    <div className="coordinates">
                      {journey.startCoordinates?.latitude?.toFixed(4)},
                      {journey.startCoordinates?.longitude?.toFixed(4)}
                    </div>
                  </td>
                  <td className="location-cell">
                    {journey.endCoordinates ? (
                      <>
                        <div className="location-text">{journey.endAddress || 'N/A'}</div>
                        <div className="coordinates">
                          {journey.endCoordinates.latitude?.toFixed(4)},
                          {journey.endCoordinates.longitude?.toFixed(4)}
                        </div>
                      </>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    {journey.calculatedDistance
                      ? `${journey.calculatedDistance.toFixed(2)} km`
                      : '-'
                    }
                  </td>
                  <td>
                    {journey.durationMinutes
                      ? `${journey.durationMinutes} min`
                      : '-'
                    }
                  </td>
                  <td>
                    <span className={`status-badge ${getStatusColor(journey.status)}`}>
                      {journey.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

export default Journeys;