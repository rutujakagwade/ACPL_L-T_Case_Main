/**
 * Application configuration constants
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: process.env.REACT_NATIVE_API_URL || 'http://72.61.227.176:5000/api',
  TIMEOUT: 30000,
};

// App Configuration
export const APP_CONFIG = {
  NAME: 'FieldX Admin',
  VERSION: '2.0.0',
  DESCRIPTION: 'Administrator Portal',
};

// Role Configuration
export const ROLES = {
  SUPERADMIN: 'superadmin',
  ADMIN: 'admin',
  USER: 'user',
};

// Status Configuration
export const STATUS = {
  ACTIVE: 'active',
  INACTIVE: 'inactive',
  PENDING: 'pending',
  APPROVED: 'approved',
  REJECTED: 'rejected',
};

export default {
  API_CONFIG,
  APP_CONFIG,
  ROLES,
  STATUS,
};

