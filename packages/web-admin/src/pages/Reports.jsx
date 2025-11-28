/**
 * Reports Page Component
 * Allows admins to generate expense reports in Excel or CSV format
 */

import React, { useState, useEffect } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useAuth } from '../context/AuthContext';
import { employeeAPI } from '../services/api';
import axios from 'axios';
import './Reports.css';

/**
 * Reports Component
 * Main report generation interface for admins
 */
function Reports() {
  const { isAdminOrSuperAdmin } = useAuth();
  
  // Date range state (default: last 30 days)
  const [startDate, setStartDate] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  });
  const [endDate, setEndDate] = useState(new Date());
  
  // Filter states
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedFormat, setSelectedFormat] = useState('excel');
  
  // Data states
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  
  // Preview statistics
  const [previewStats, setPreviewStats] = useState(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  /**
   * Fetch employees on component mount
   */
  useEffect(() => {
    fetchEmployees();
  }, []);

  /**
   * Fetch employees list
   */
  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      if (response.data.success) {
        // Filter only active employees
        const activeEmployees = response.data.data.employees.filter(emp => emp.isActive);
        setEmployees(activeEmployees);
      }
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError('Failed to load employees');
    }
  };

  /**
   * Validate date range
   */
  const validateDates = () => {
    if (!startDate || !endDate) {
      setError('Please select both start and end dates');
      return false;
    }
    
    if (startDate > endDate) {
      setError('Start date must be before or equal to end date');
      return false;
    }
    
    return true;
  };

  /**
   * Handle report generation
   */
  const handleGenerateReport = async () => {
    try {
      // Clear previous messages
      setError(null);
      setSuccess(null);
      
      // Validate dates
      if (!validateDates()) {
        return;
      }
      
      setLoading(true);
      
      // Build query parameters
      const params = {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        format: selectedFormat,
        status: selectedStatus
      };
      
      if (selectedEmployee) {
        params.employeeId = selectedEmployee;
      }
      
      // Make API request with manual auth header for blob download
      const token = localStorage.getItem('token');
      const response = await axios.get('http://72.61.227.176:5000/api/reports/expense-report', {
        params,
        responseType: 'blob', // Important for file download
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        }
      });
      
      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      
      // Set filename based on format
      let extension;
      if (selectedFormat === 'excel') {
        extension = 'xlsx';
      } else if (selectedFormat === 'pdf') {
        extension = 'pdf';
      } else {
        extension = 'csv';
      }
      const filename = `expense-report-${formatDateForFilename(startDate)}-to-${formatDateForFilename(endDate)}.${extension}`;
      link.setAttribute('download', filename);
      
      // Trigger download
      document.body.appendChild(link);
      link.click();
      link.remove();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      
      // Show success message
      setSuccess('Report downloaded successfully!');
      
    } catch (err) {
      console.error('Error generating report:', err);
      if (err.response?.status === 404) {
        setError('No expenses found for the selected criteria');
      } else if (err.response?.status === 429) {
        setError('Too many report requests. Please try again later.');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else {
        setError('Failed to generate report. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  /**
   * Format date for filename (YYYY-MM-DD)
   */
  const formatDateForFilename = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  /**
   * Format date for display (DD/MM/YYYY)
   */
  const formatDateForDisplay = (date) => {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  };

  // Redirect if not admin
  if (!isAdminOrSuperAdmin()) {
    return (
      <div className="reports-page">
        <div className="error-message">
          You do not have permission to access this page.
        </div>
      </div>
    );
  }

  return (
    <div className="reports-page">
      <div className="reports-header">
        <h1>
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '12px', verticalAlign: 'middle'}}>
            <path d="M9 19V13L3 7V21H21V7L15 13V19H9Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M9 11L3 5L7 3H17L21 5L15 11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Expense Reports
        </h1>
        <p className="subtitle">Generate comprehensive expense reports in Excel, CSV, or PDF format</p>
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 9V11M12 15H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <span>{error}</span>
          <button className="alert-close" onClick={() => setError(null)}>×</button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </span>
          <span>{success}</span>
          <button className="alert-close" onClick={() => setSuccess(null)}>×</button>
        </div>
      )}

      {/* Filter Panel */}
      <div className="filter-panel">
        <h2>Report Filters</h2>

        <div className="filter-grid">
          {/* Date Range */}
          <div className="filter-group">
            <label>Date Range *</label>
            <div className="date-range-inputs">
              <div className="date-input-wrapper">
                <label className="date-label">From:</label>
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setStartDate(date)}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  dateFormat="dd/MM/yyyy"
                  className="date-input"
                  placeholderText="Select start date"
                  maxDate={new Date()}
                />
              </div>
              <div className="date-input-wrapper">
                <label className="date-label">To:</label>
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setEndDate(date)}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  dateFormat="dd/MM/yyyy"
                  className="date-input"
                  placeholderText="Select end date"
                  maxDate={new Date()}
                />
              </div>
            </div>
            <small className="help-text">
              Selected range: {formatDateForDisplay(startDate)} to {formatDateForDisplay(endDate)}
            </small>
          </div>

          {/* Employee Filter */}
          <div className="filter-group">
            <label>Employee</label>
            <select
              value={selectedEmployee}
              onChange={(e) => setSelectedEmployee(e.target.value)}
              className="filter-select"
            >
              <option value="">All Employees</option>
              {employees.map(emp => (
                <option key={emp._id} value={emp._id}>
                  {emp.name} ({emp.employeeId})
                </option>
              ))}
            </select>
            <small className="help-text">
              {selectedEmployee ? 'Single employee selected' : 'All employees will be included'}
            </small>
          </div>

          {/* Status Filter */}
          <div className="filter-group">
            <label>Status</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  value="all"
                  checked={selectedStatus === 'all'}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                />
                <span>All</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="approved"
                  checked={selectedStatus === 'approved'}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                />
                <span>Approved</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="pending"
                  checked={selectedStatus === 'pending'}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                />
                <span>Pending</span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="rejected"
                  checked={selectedStatus === 'rejected'}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                />
                <span>Rejected</span>
              </label>
            </div>
          </div>

          {/* Format Selector */}
          <div className="filter-group">
            <label>Report Format *</label>
            <div className="radio-group">
              <label className="radio-label">
                <input
                  type="radio"
                  value="excel"
                  checked={selectedFormat === 'excel'}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '6px', verticalAlign: 'middle'}}>
                    <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M16 13H8M16 17H8M10 9H8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Excel (.xlsx)
                </span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="csv"
                  checked={selectedFormat === 'csv'}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '6px', verticalAlign: 'middle'}}>
                    <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 13H16M8 17H16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  CSV (.csv)
                </span>
              </label>
              <label className="radio-label">
                <input
                  type="radio"
                  value="pdf"
                  checked={selectedFormat === 'pdf'}
                  onChange={(e) => setSelectedFormat(e.target.value)}
                />
                <span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '6px', verticalAlign: 'middle'}}>
                    <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M9 13H15M9 17H15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  PDF (.pdf)
                </span>
              </label>
            </div>
            <small className="help-text">
              {selectedFormat === 'excel'
                ? 'Excel format includes professional formatting and calculations'
                : selectedFormat === 'pdf'
                ? 'PDF format provides printable reports with tables'
                : 'CSV format is a simple comma-separated file'}
            </small>
          </div>
        </div>

        {/* Generate Button */}
        <div className="button-group">
          <button
            className="btn btn-primary btn-generate"
            onClick={handleGenerateReport}
            disabled={loading || !startDate || !endDate}
          >
            {loading ? (
              <>
                <span className="spinner"></span>
                Generating Report...
              </>
            ) : (
              <>
                <span className="btn-icon">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 10V16M9 13L12 16L15 13M3 17V7C3 5.89543 3.89543 5 5 5H9L11 7H19C20.1046 7 21 7.89543 21 9V17C21 18.1046 20.1046 19 19 19H5C3.89543 19 3 18.1046 3 17Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </span>
                Generate & Download Report
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info Panel */}
      <div className="info-panel">
        <h3>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '8px', verticalAlign: 'middle'}}>
            <path d="M13 16H12V12H11M12 8H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Report Information
        </h3>
        <div className="info-grid">
          <div className="info-item">
            <span className="info-label">Report Columns:</span>
            <span className="info-value">12 columns including date, customer, location, amounts, and status</span>
          </div>
          <div className="info-item">
            <span className="info-label">Distance Rate:</span>
            <span className="info-value">₹8 per kilometer</span>
          </div>
          <div className="info-item">
            <span className="info-label">Excel Features:</span>
            <span className="info-value">Professional formatting, calculations, and totals</span>
          </div>
          <div className="info-item">
            <span className="info-label">PDF Features:</span>
            <span className="info-value">Printable tables with centered text and borders</span>
          </div>
          <div className="info-item">
            <span className="info-label">Rate Limit:</span>
            <span className="info-value">Maximum 10 reports per hour</span>
          </div>
        </div>
      </div>

      {/* Usage Instructions */}
      <div className="instructions-panel">
        <h3>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '8px', verticalAlign: 'middle'}}>
            <path d="M12 16V12M12 8H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          How to Use
        </h3>
        <ol className="instructions-list">
          <li>Select the date range for the report (required)</li>
          <li>Choose a specific employee or leave as "All Employees"</li>
          <li>Select the expense status filter (All, Approved, Pending, or Rejected)</li>
          <li>Choose your preferred format (Excel, CSV, or PDF)</li>
          <li>Click "Generate & Download Report" to download the file</li>
        </ol>
        <p className="note">
          <strong>Note:</strong> Excel format is recommended for comprehensive reports with professional formatting.
          PDF format is ideal for printing and sharing. CSV format is suitable for importing into other systems.
        </p>
      </div>
    </div>
  );
}

export default Reports;

