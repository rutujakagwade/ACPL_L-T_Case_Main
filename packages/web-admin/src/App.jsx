/**
 * Main App Component
 * Sets up routing and authentication context for the application
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PrivateRoute, { AdminRoute, PublicRoute } from './components/PrivateRoute';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Approvals from './pages/Approvals';
import Journeys from './pages/Journeys';
import Balances from './pages/Balances';
import Employees from './pages/Employees';
import Reports from './pages/Reports';
import AdminSettings from './pages/AdminSettings';
import './App.css';

/**
 * App Component
 * Main application component with routing
 */
function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes - Only accessible when NOT authenticated */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />

          {/* Private Routes - Require authentication */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />

          {/* Admin Routes - Require admin role */}
          <Route
            path="/employees"
            element={
              <AdminRoute>
                <Layout>
                  <Employees />
                </Layout>
              </AdminRoute>
            }
          />


          <Route
            path="/approvals"
            element={
              <AdminRoute>
                <Layout>
                  <Approvals />
                </Layout>
              </AdminRoute>
            }
          />

          <Route
            path="/journeys"
            element={
              <AdminRoute>
                <Layout>
                  <Journeys />
                </Layout>
              </AdminRoute>
            }
          />


          <Route
            path="/balances"
            element={
              <AdminRoute>
                <Layout>
                  <Balances />
                </Layout>
              </AdminRoute>
            }
          />

          <Route
            path="/reports"
            element={
              <AdminRoute>
                <Layout>
                  <Reports />
                </Layout>
              </AdminRoute>
            }
          />

          <Route
            path="/settings"
            element={
              <AdminRoute>
                <Layout>
                  <AdminSettings />
                </Layout>
              </AdminRoute>
            }
          />

          {/* Default Route - Redirect to dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* 404 Route */}
          <Route path="*" element={<div className="page"><h1>404 - Page Not Found</h1></div>} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;

