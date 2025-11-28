/**
 * Sidebar Navigation Component
 * Provides navigation links for all main pages in the web admin application
 */

import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Sidebar.css';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', adminOnly: false },
    { path: '/employees', label: 'Employees', adminOnly: true },
    { path: '/approvals', label: 'Approvals', adminOnly: true },
    { path: '/journeys', label: 'Journeys', adminOnly: true },
    { path: '/balances', label: 'Balances', adminOnly: true },
    { path: '/reports', label: 'Reports', adminOnly: true },
    { path: '/settings', label: 'Settings', adminOnly: true },
  ];

  const isAdmin = user?.role === 'admin' || user?.role === 'superadmin';

  return (
    <div className="sidebar">
      {/* Primary Branding Group */}
      <div className="sidebar-branding">
        <Link to="/dashboard" className="sidebar-primary-brand">
          <img
            src="/SSHEAVY.jpg"
            alt="SSHeavy Logo"
            className="sidebar-ssheavy-logo"
          />
          <div className="sidebar-brand-text">
            <h1 className="sidebar-brand-title">SSHeavy</h1>
            <p className="sidebar-brand-tagline">Case Construction Dealer</p>
          </div>
        </Link>

        {/* Secondary Branding */}
        <div className="sidebar-secondary-brand">
          <h2 className="sidebar-app-name">Concur</h2>
          <p className="sidebar-app-subtitle">Field Agent Portal</p>
        </div>

        {/* Divider */}
        <div className="sidebar-divider"></div>
      </div>

        {/* Navigation Links */}
        <nav className="sidebar-nav">
          <ul>
            {navItems.map((item) => {
              // Skip admin-only items if user is not admin
              if (item.adminOnly && !isAdmin) {
                return null;
              }

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`nav-link ${isActive(item.path) ? 'active' : ''}`}
                  >
                    <span className="nav-label">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User Info at Bottom */}
        <div className="sidebar-user">
          <div className="user-avatar">
            {user?.name?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div className="user-info">
            <p className="user-name">{user?.name || 'User'}</p>
            <p className="user-role">{user?.role || 'user'}</p>
          </div>
        </div>

        {/* Logout Button */}
        <div className="sidebar-footer">
          <button
            className="logout-btn"
            onClick={handleLogout}
          >
            <span>Logout</span>
          </button>
        </div>
    </div>
  );
};

export default Sidebar;

