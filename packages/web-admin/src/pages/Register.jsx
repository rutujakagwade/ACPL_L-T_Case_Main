/**
 * Register Page Component
 * RBAC: Registration is now restricted to Super Admin only
 * This page displays an informational message
 */

import React from 'react';
import { Link } from 'react-router-dom';
import './Register.css';

const Register = () => {
  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-header">
          {/* Primary Branding Group */}
          <div className="register-primary-brand">
            <img
              src="/SSHEAVY.jpg"
              alt="SSHeavy Logo"
              className="register-ssheavy-logo-small"
            />
            <div className="register-brand-text">
              <h1 className="register-brand-title-small">Concur</h1>
              <p className="register-brand-tagline-small">Field Agent Portal</p>
            </div>
          </div>
        </div>

        <div className="alert alert-info">
          <h3>Self-Registration is Disabled</h3>
          <p>
            For security reasons, user registration is now restricted to <strong>Super Admin</strong> only.
          </p>
        </div>

        <div className="info-box">
          <h4>How to Get Access:</h4>
          <ol>
            <li>Contact your system administrator or Super Admin</li>
            <li>Request account creation with your details:
              <ul>
                <li>Full Name</li>
                <li>Email Address</li>
                <li>Employee ID (if applicable)</li>
                <li>Requested Role (User/Admin)</li>
              </ul>
            </li>
            <li>Super Admin will create your account and provide credentials</li>
            <li>You will receive your login credentials via email</li>
          </ol>
        </div>

        <div className="info-box">
          <h4>Role-Based Access Control (RBAC):</h4>
          <ul>
            <li><strong>Super Admin:</strong> Full system access, manages all users and admins</li>
            <li><strong>Admin:</strong> Manages assigned users, approves expenses</li>
            <li><strong>User:</strong> Field agents who submit expenses and journeys</li>
          </ul>
        </div>

        <div className="register-footer">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="link-primary">
              Sign in here
            </Link>
          </p>
          <p className="text-muted">
            FieldX - Field Agent Expense Tracking System v1.0.0
          </p>
          {/* SSHeavy Branding at Bottom */}
          <div className="register-ssheavy-bottom">
            <img
              src="/SSHEAVY.jpg"
              alt="SSHeavy Logo"
              className="register-ssheavy-logo-bottom"
            />
            <div className="register-ssheavy-text">
              <span className="register-ssheavy-name">SSHeavy</span>
              <span className="register-ssheavy-tagline">Case Construction Dealer</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
