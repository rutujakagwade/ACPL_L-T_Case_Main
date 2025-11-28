/**
 * Dashboard Page Component
 * Displays admin dashboard with key statistics and metrics
 */

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await dashboardAPI.getAdminDashboard();
      setDashboardData(response.data.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Loading dashboard data...</p>
        </div>
        <div className="loading-spinner">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>Error loading dashboard</p>
        </div>
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchDashboardData} className="btn-secondary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="dashboard-container">
        <div className="dashboard-header">
          <h1>Dashboard</h1>
          <p>No dashboard data available</p>
        </div>
      </div>
    );
  }

  const { overview, topSpenders, lowBalanceEmployees, monthStats } = dashboardData;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <div className="header-left">
          <h1>Dashboard</h1>
          <p>Welcome back, {user?.name || 'Admin'}!</p>
        </div>
        <div className="header-right">
          <button className="btn btn-secondary logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Quick Navigation */}
      <div className="dashboard-navigation">
        <h2>Quick Actions</h2>
        <div className="nav-grid">
          <button
            className="nav-card"
            onClick={() => navigate('/approvals')}
          >
            <div className="nav-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 11L12 14L22 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-content">
              <h3>Expense Approvals</h3>
              <p>Review and approve pending expenses</p>
            </div>
          </button>

          <button
            className="nav-card"
            onClick={() => navigate('/employees')}
          >
            <div className="nav-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 20H22V18C22 16.3431 20.6569 15 19 15C18.0444 15 17.1931 15.4468 16.6438 16.1429M17 20H7M17 20V18C17 17.3438 16.8707 16.717 16.6438 16.1429M7 20H2V18C2 16.3431 3.34315 15 5 15C5.95561 15 6.80686 15.4468 7.35625 16.1429M7 20V18C7 17.3438 7.12933 16.717 7.35625 16.1429M7.35625 16.1429C8.0935 14.301 9.89482 13 12 13C14.1052 13 15.9065 14.301 16.6438 16.1429M15 7C15 8.65685 13.6569 10 12 10C10.3431 10 9 8.65685 9 7C9 5.34315 10.3431 4 12 4C13.6569 4 15 5.34315 15 7ZM21 7C21 9.20914 19.2091 11 17 11C14.7909 11 13 9.20914 13 7C13 4.79086 14.7909 3 17 3C19.2091 3 21 4.79086 21 7ZM9 7C9 9.20914 7.20914 11 5 11C2.79086 11 1 9.20914 1 7C1 4.79086 2.79086 3 5 3C7.20914 3 9 4.79086 9 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-content">
              <h3>Employee Management</h3>
              <p>Manage field agents and admins</p>
            </div>
          </button>

          <button
            className="nav-card"
            onClick={() => navigate('/journeys')}
          >
            <div className="nav-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M19 9L12 15L5 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M3 7L12 13L21 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-content">
              <h3>Journey Records</h3>
              <p>View all journey tracking data</p>
            </div>
          </button>


          <button
            className="nav-card"
            onClick={() => navigate('/balances')}
          >
            <div className="nav-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 1V23M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-content">
              <h3>Balance Management</h3>
              <p>Add balance to employee accounts</p>
            </div>
          </button>

          <button
            className="nav-card"
            onClick={() => navigate('/reports')}
          >
            <div className="nav-icon">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M9 19V13L3 7V21H21V7L15 13V19H9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M9 11L3 5L7 3H17L21 5L15 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <div className="nav-content">
              <h3>Reports</h3>
              <p>Generate detailed reports</p>
            </div>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="dashboard-grid">
        <div className="stat-card">
          <div className="stat-icon pending">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 8V12L15 15M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{overview.pendingApprovals}</h3>
            <p>Pending Approvals</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon money">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 1V23M17 5H9.5C8.57174 5 7.6815 5.36875 7.02513 6.02513C6.36875 6.6815 6 7.57174 6 8.5C6 9.42826 6.36875 10.3185 7.02513 10.9749C7.6815 11.6313 8.57174 12 9.5 12H14.5C15.4283 12 16.3185 12.3687 16.9749 13.0251C17.6313 13.6815 18 14.5717 18 15.5C18 16.4283 17.6313 17.3185 16.9749 17.9749C16.3185 18.6313 15.4283 19 14.5 19H6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>₹{overview.thisMonthTotal.toLocaleString()}</h3>
            <p>This Month's Expenses</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon users">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17 20H22V18C22 16.3431 20.6569 15 19 15C18.0444 15 17.1931 15.4468 16.6438 16.1429M17 20H7M17 20V18C17 17.3438 16.8707 16.717 16.6438 16.1429M7 20H2V18C2 16.3431 3.34315 15 5 15C5.95561 15 6.80686 15.4468 7.35625 16.1429M7 20V18C7 17.3438 7.12933 16.717 7.35625 16.1429M7.35625 16.1429C8.0935 14.301 9.89482 13 12 13C14.1052 13 15.9065 14.301 16.6438 16.1429M15 7C15 8.65685 13.6569 10 12 10C10.3431 10 9 8.65685 9 7C9 5.34315 10.3431 4 12 4C13.6569 4 15 5.34315 15 7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{overview.totalEmployees}</h3>
            <p>Total Employees</p>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon journey">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 9L12 15L5 9" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17V7Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3 7L12 13L21 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="stat-content">
            <h3>{overview.activeJourneys}</h3>
            <p>Active Journeys</p>
          </div>
        </div>
      </div>

      <div className="dashboard-content">
        {/* Monthly Statistics */}
        <div className="dashboard-section">
          <h2>This Month's Statistics</h2>
          <div className="stats-grid">
            <div className="stat-item">
              <span className="stat-label">Approved Expenses:</span>
              <span className="stat-value approved">{monthStats.approvedExpenses}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Pending Expenses:</span>
              <span className="stat-value pending">{monthStats.pendingExpenses}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Rejected Expenses:</span>
              <span className="stat-value rejected">{monthStats.rejectedExpenses}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Total Expenses:</span>
              <span className="stat-value total">{monthStats.totalExpenses}</span>
            </div>
          </div>
        </div>

        {/* Top Spenders */}
        <div className="dashboard-section">
          <h2>Top Spenders This Month</h2>
          {topSpenders.length > 0 ? (
            <div className="spenders-list">
              {topSpenders.map((spender, index) => (
                <div key={spender.userId} className="spender-item">
                  <div className="spender-rank">#{index + 1}</div>
                  <div className="spender-info">
                    <h4>{spender.name}</h4>
                    <p>{spender.employeeId} • {spender.email}</p>
                  </div>
                  <div className="spender-amount">
                    <span className="amount">₹{spender.totalExpenses.toLocaleString()}</span>
                    <span className="count">{spender.expenseCount} expenses</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">No expense data available for this month</p>
          )}
        </div>

        {/* Low Balance Employees */}
        <div className="dashboard-section">
          <h2>Employees with Low Balance</h2>
          {lowBalanceEmployees.length > 0 ? (
            <div className="balance-list">
              {lowBalanceEmployees.map((employee) => (
                <div key={employee._id} className="balance-item">
                  <div className="employee-info">
                    <h4>{employee.name}</h4>
                    <p>{employee.employeeId} • {employee.email}</p>
                  </div>
                  <div className="balance-amount negative">
                    ₹{employee.advanceBalance.toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">All employees have positive or zero balance</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;