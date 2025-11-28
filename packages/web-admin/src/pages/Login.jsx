/**
 * Login Page Component
 * Provides email/password authentication form for admin users
 */

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const { login, isLoading } = useAuth();

  // Form state
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  // Error and validation state
  const [errors, setErrors] = useState({});
  const [loginError, setLoginError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Handle input change
   * @param {Event} e - Input change event
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Clear login error
    if (loginError) {
      setLoginError('');
    }
  };

  /**
   * Validate form data
   * @returns {boolean} True if form is valid
   */
  const validateForm = () => {
    const newErrors = {};

    // Email validation
    if (!formData.email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  /**
   * Handle form submission
   * @param {Event} e - Form submit event
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate form
    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setLoginError('');

    try {
      // Call login function from auth context
      await login(formData.email, formData.password);

      // Redirect to dashboard on success
      navigate('/dashboard');
    } catch (error) {
      console.error('Login failed:', error);
      
      // Set error message
      const errorMessage = error.message || 'Login failed. Please check your credentials.';
      setLoginError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          {/* Primary Branding Group */}
          <div className="login-primary-brand">
            <img
              src="/SSHEAVY.jpg"
              alt="SSHeavy Logo"
              className="login-ssheavy-logo-small"
            />
            <div className="login-brand-text">
              <h1 className="login-brand-title-small">Concur</h1>
              <p className="login-brand-tagline-small">Field Agent Portal</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {/* Login Error Alert */}
          {loginError && (
            <div className="alert alert-error">
              {loginError}
            </div>
          )}

          {/* Email Field */}
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className={errors.email ? 'input-error' : ''}
              placeholder="admin@fieldx.com"
              disabled={isSubmitting || isLoading}
              autoComplete="email"
              autoFocus
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          {/* Password Field */}
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className={errors.password ? 'input-error' : ''}
              placeholder="Enter your password"
              disabled={isSubmitting || isLoading}
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting || isLoading}
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="login-footer">
          <p>
            Don't have an account?{' '}
            <Link to="/register" className="link-primary">
              Create one here
            </Link>
          </p>
          <p className="text-muted">
            FieldX - Field Agent Expense Tracking System
          </p>
          {/* SSHeavy Branding at Bottom */}
          <div className="login-ssheavy-bottom">
            <img
              src="/SSHEAVY.jpg"
              alt="SSHeavy Logo"
              className="login-ssheavy-logo-bottom"
            />
            <div className="login-ssheavy-text">
              <span className="login-ssheavy-name">SSHeavy</span>
              <span className="login-ssheavy-tagline">Case Construction Dealer</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;

