/**
 * Private Route Component
 * Protects routes that require authentication
 * Redirects to login if user is not authenticated
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './PrivateRoute.css';

/**
 * PrivateRoute Component
 * Wrapper component that checks authentication before rendering children
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if authenticated
 * @returns {React.ReactNode} Children or redirect to login
 */
const PrivateRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect to login if not authenticated
  // Save the attempted location to redirect back after login
  if (!isAuthenticated()) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Render children if authenticated
  return children;
};

/**
 * AdminRoute Component
 * Protects routes that require admin role
 * Redirects to login if not authenticated, or to dashboard if not admin
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if admin
 * @returns {React.ReactNode} Children, redirect to login, or redirect to dashboard
 */
export const AdminRoute = ({ children }) => {
   const { isAuthenticated, isAdminOrSuperAdmin, isLoading } = useAuth();
   const location = useLocation();

   // Show loading state while checking authentication
   if (isLoading) {
     return (
       <div className="loading-container">
         <div className="loading-spinner"></div>
         <p>Loading...</p>
       </div>
     );
   }

   // Redirect to login if not authenticated
   if (!isAuthenticated()) {
     return <Navigate to="/login" state={{ from: location }} replace />;
   }

   // Redirect to dashboard if authenticated but not admin or superadmin
   if (!isAdminOrSuperAdmin()) {
     return <Navigate to="/dashboard" replace />;
   }

   // Render children if authenticated and admin/superadmin
   return children;
 };

/**
 * PublicRoute Component
 * Protects routes that should only be accessible when NOT authenticated
 * Redirects to dashboard if already authenticated (e.g., login page)
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components to render if not authenticated
 * @returns {React.ReactNode} Children or redirect to dashboard
 */
export const PublicRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  // Show loading state while checking authentication
  if (isLoading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  // Redirect to dashboard if already authenticated
  if (isAuthenticated()) {
    // Check if there's a saved location to redirect to
    const from = location.state?.from?.pathname || '/dashboard';
    return <Navigate to={from} replace />;
  }

  // Render children if not authenticated
  return children;
};

export default PrivateRoute;

