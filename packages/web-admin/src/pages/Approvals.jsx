/**
 * Approvals Page Component
 * Displays pending expenses with variance-based filtering and approval actions
 */

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import api, { employeeAPI, expenseAPI } from '../services/api';
import ExpenseDetailModal from '../components/ExpenseDetailModal';
import './Approvals.css';

/**
 * Get variance color class based on percentage
 * @param {number} variance - Variance percentage
 * @returns {string} CSS class name
 */
const getVarianceColor = (variance) => {
  if (variance <= 10) return 'variance-low';
  if (variance <= 20) return 'variance-medium';
  return 'variance-high';
};

/**
 * Approvals Component
 * Main approval interface for admins
 */
function Approvals() {
   const { isAdminOrSuperAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState('pending'); // 'pending' or 'approved'
  const [expenses, setExpenses] = useState([]);
  const [approvedExpenses, setApprovedExpenses] = useState([]);
  const [filteredExpenses, setFilteredExpenses] = useState([]);
  const [filteredApprovedExpenses, setFilteredApprovedExpenses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedExpense, setSelectedExpense] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [maxVariance, setMaxVariance] = useState('10'); // Default 10%

  // Filter states for pending expenses
  const [pendingFilters, setPendingFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: '',
    variance: 'all',
    status: 'pending'
  });

  // Filter states for approved expenses
  const [approvedFilters, setApprovedFilters] = useState({
    startDate: '',
    endDate: '',
    employeeId: '',
    type: 'all',
    minAmount: '',
    maxAmount: '',
    sortBy: 'approvedAt',
    sortOrder: 'desc',
    page: 1,
    limit: 20
  });

  /**
   * Fetch expenses and employees on component mount
   */
  useEffect(() => {
    fetchData();
  }, []);

  /**
   * Apply filters when expenses or filters change
   */
  useEffect(() => {
    if (activeTab === 'pending') {
      applyPendingFilters();
    } else {
      applyApprovedFilters();
    }
  }, [expenses, approvedExpenses, pendingFilters, approvedFilters, activeTab]);

  /**
   * Re-fetch approved expenses when filters change (server-side pagination/filtering)
   */
  useEffect(() => {
    if (activeTab === 'approved') {
      fetchData();
    }
  }, [approvedFilters.page, approvedFilters.sortBy, approvedFilters.sortOrder]);

  /**
   * Fetch expenses and employees from API
   */
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);

      console.log('Fetching expenses and employees for admin');
      const [pendingRes, approvedRes, employeesRes] = await Promise.all([
        expenseAPI.getAll({ status: 'pending' }),
        expenseAPI.getAll({
          status: 'approved',
          page: approvedFilters.page,
          limit: approvedFilters.limit,
          sortBy: approvedFilters.sortBy,
          sortOrder: approvedFilters.sortOrder
        }),
        employeeAPI.getAll()
      ]);

      console.log('Pending expenses response:', pendingRes.data);
      console.log('Approved expenses response:', approvedRes.data);
      console.log('Employees response:', employeesRes.data);

      setExpenses(pendingRes.data?.data?.expenses || []);
      setApprovedExpenses(approvedRes.data?.data?.expenses || []);
      setEmployees(employeesRes.data?.data?.employees || []);
    } catch (err) {
      console.error('Error fetching data:', err);
      console.error('Error response:', err.response);
      setError(err.response?.data?.message || 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Apply filters to pending expenses list
   */
  const applyPendingFilters = () => {
    let filtered = [...expenses];

    // Filter by date range - convert dates to start/end of day for accurate comparison
    if (pendingFilters.startDate) {
      const startDate = new Date(pendingFilters.startDate);
      startDate.setHours(0, 0, 0, 0); // Start of day
      filtered = filtered.filter(exp => {
        const expDate = new Date(exp.date);
        expDate.setHours(0, 0, 0, 0); // Normalize to start of day
        return expDate >= startDate;
      });
    }
    if (pendingFilters.endDate) {
      const endDate = new Date(pendingFilters.endDate);
      endDate.setHours(23, 59, 59, 999); // End of day
      filtered = filtered.filter(exp => {
        const expDate = new Date(exp.date);
        expDate.setHours(23, 59, 59, 999); // Normalize to end of day
        return expDate <= endDate;
      });
    }

    // Filter by employee
    if (pendingFilters.employeeId) {
      filtered = filtered.filter(exp =>
        exp.userId?._id === pendingFilters.employeeId
      );
    }

    // Filter by variance
    if (pendingFilters.variance !== 'all') {
      filtered = filtered.filter(exp => {
        if (exp.type !== 'journey') return true;
        const variance = exp.variancePercentage || 0;

        if (pendingFilters.variance === 'low') return variance <= 10;
        if (pendingFilters.variance === 'medium') return variance > 10 && variance <= 20;
        if (pendingFilters.variance === 'high') return variance > 20;
        return true;
      });
    }

    // Filter by status
    if (pendingFilters.status && pendingFilters.status !== 'all') {
      filtered = filtered.filter(exp => exp.status === pendingFilters.status);
    }

    setFilteredExpenses(filtered);
  };

  /**
   * Apply filters to approved expenses list
   */
  const applyApprovedFilters = () => {
    let filtered = [...approvedExpenses];

    // Filter by date range
    if (approvedFilters.startDate) {
      const startDate = new Date(approvedFilters.startDate);
      startDate.setHours(0, 0, 0, 0);
      filtered = filtered.filter(exp => {
        const expDate = new Date(exp.approvedAt || exp.date);
        return expDate >= startDate;
      });
    }
    if (approvedFilters.endDate) {
      const endDate = new Date(approvedFilters.endDate);
      endDate.setHours(23, 59, 59, 999);
      filtered = filtered.filter(exp => {
        const expDate = new Date(exp.approvedAt || exp.date);
        return expDate <= endDate;
      });
    }

    // Filter by employee
    if (approvedFilters.employeeId) {
      filtered = filtered.filter(exp =>
        exp.userId?._id === approvedFilters.employeeId
      );
    }

    // Filter by type
    if (approvedFilters.type && approvedFilters.type !== 'all') {
      filtered = filtered.filter(exp => exp.type === approvedFilters.type);
    }

    // Filter by amount range
    if (approvedFilters.minAmount) {
      const minAmount = parseFloat(approvedFilters.minAmount);
      filtered = filtered.filter(exp => (exp.approvedAmount || exp.amount) >= minAmount);
    }
    if (approvedFilters.maxAmount) {
      const maxAmount = parseFloat(approvedFilters.maxAmount);
      filtered = filtered.filter(exp => (exp.approvedAmount || exp.amount) <= maxAmount);
    }

    setFilteredApprovedExpenses(filtered);
  };

  /**
   * Handle pending filter change
   */
  const handlePendingFilterChange = (field, value) => {
    setPendingFilters(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Handle approved filter change
   */
  const handleApprovedFilterChange = (field, value) => {
    setApprovedFilters(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Handle approved filters submit (for server-side filtering)
   */
  const handleApprovedFiltersSubmit = async () => {
    await fetchData(); // Re-fetch with new filters
  };

  /**
   * Handle page change for approved expenses
   */
  const handlePageChange = (newPage) => {
    setApprovedFilters(prev => ({ ...prev, page: newPage }));
  };

  /**
   * Open expense detail modal
   */
  const handleRowClick = (expense) => {
    setSelectedExpense(expense);
    setShowModal(true);
  };

  /**
   * Close expense detail modal
   */
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedExpense(null);
  };

  /**
   * Handle expense approval/rejection from modal
   */
  const handleExpenseAction = async () => {
    await fetchData();
    setSelectedIds([]);
  };

  /**
   * Handle checkbox selection
   */
  const handleCheckboxChange = (expenseId) => {
    setSelectedIds(prev => {
      if (prev.includes(expenseId)) {
        return prev.filter(id => id !== expenseId);
      } else {
        return [...prev, expenseId];
      }
    });
  };

  /**
   * Handle select all checkbox
   */
  const handleSelectAll = () => {
    if (selectedIds.length === filteredExpenses.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredExpenses.map(exp => exp._id));
    }
  };

  /**
   * Handle bulk approve
   */
  const handleBulkApprove = async () => {
    if (selectedIds.length === 0) {
      alert('Please select expenses to approve');
      return;
    }

    const varianceThreshold = parseFloat(maxVariance);
    if (isNaN(varianceThreshold) || varianceThreshold < 0) {
      alert('Please enter a valid variance percentage');
      return;
    }

    if (!window.confirm(`Approve ${selectedIds.length} expense(s) with variance ≤ ${varianceThreshold}%?`)) {
      return;
    }

    try {
      setLoading(true);
      await expenseAPI.bulkApprove({
        expenseIds: selectedIds,
        maxVariance: varianceThreshold,
        approvedOption: 2 // Use manual entry amount for bulk approval
      });
      alert('Expenses approved successfully');
      await fetchData();
      setSelectedIds([]);
    } catch (err) {
      console.error('Error bulk approving:', err);
      alert(err.response?.data?.message || 'Failed to approve expenses');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Check if bulk approve should be enabled
   * Enabled when expenses are selected
   */
  const isBulkApproveEnabled = () => {
    return selectedIds.length > 0;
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

  if (loading && expenses.length === 0) {
    return (
      <div className="page">
        <div className="loading">Loading approvals...</div>
      </div>
    );
  }

  return (
    <div className="approvals-page">
      <div className="page-header">
        <h1>Expense Approvals</h1>
        {activeTab === 'pending' && (
          <div className="bulk-approve-controls">
            <div className="variance-input-group">
              <label htmlFor="maxVariance">Max Variance %:</label>
              <input
                id="maxVariance"
                type="number"
                min="0"
                step="0.1"
                value={maxVariance}
                onChange={(e) => setMaxVariance(e.target.value)}
                placeholder="10"
                className="variance-input"
              />
            </div>
            <button
              className="btn btn-primary"
              onClick={handleBulkApprove}
              disabled={!isBulkApproveEnabled() || loading}
              title={selectedIds.length === 0 ? 'Select expenses to bulk approve' : ''}
            >
              Bulk Approve ({selectedIds.length})
            </button>
          </div>
        )}
      </div>

      {/* Tab Navigation */}
      <div className="tabs-container">
        <button
          className={`tab-button ${activeTab === 'pending' ? 'active' : ''}`}
          onClick={() => setActiveTab('pending')}
        >
          Pending Approvals ({filteredExpenses.length})
        </button>
        <button
          className={`tab-button ${activeTab === 'approved' ? 'active' : ''}`}
          onClick={() => setActiveTab('approved')}
        >
          Approved Expenses ({filteredApprovedExpenses.length})
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <div className="filters-container">
        <div className="filter-group">
          <label>Start Date:</label>
          <input
            type="date"
            value={pendingFilters.startDate}
            onChange={(e) => handlePendingFilterChange('startDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>End Date:</label>
          <input
            type="date"
            value={pendingFilters.endDate}
            onChange={(e) => handlePendingFilterChange('endDate', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Employee:</label>
          <select
            value={pendingFilters.employeeId}
            onChange={(e) => handlePendingFilterChange('employeeId', e.target.value)}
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
          <label>Variance:</label>
          <select
            value={pendingFilters.variance}
            onChange={(e) => handlePendingFilterChange('variance', e.target.value)}
          >
            <option value="all">All</option>
            <option value="low">≤10%</option>
            <option value="medium">10-20%</option>
            <option value="high">&gt;20%</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={pendingFilters.status}
            onChange={(e) => handlePendingFilterChange('status', e.target.value)}
          >
            <option value="pending">Pending</option>
            <option value="all">All</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {/* Expenses Table */}
      {activeTab === 'pending' ? (
        <div className="table-container">
          {filteredExpenses.length === 0 ? (
            <div className="empty-state">
              <p>No pending expenses found matching the filters.</p>
            </div>
          ) : (
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>
                    <input
                      type="checkbox"
                      checked={selectedIds.length === filteredExpenses.length && filteredExpenses.length > 0}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th>Employee</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>System Distance</th>
                  <th>Manual Distance</th>
                  <th>Variance %</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map(expense => (
                  <tr
                    key={expense._id}
                    onClick={() => handleRowClick(expense)}
                    className="clickable-row"
                  >
                    <td onClick={(e) => e.stopPropagation()}>
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(expense._id)}
                        onChange={() => handleCheckboxChange(expense._id)}
                      />
                    </td>
                    <td>{expense.userId?.name || 'N/A'}</td>
                    <td>{format(new Date(expense.date), 'dd-MM-yyyy')}</td>
                    <td className="capitalize">{expense.type}</td>
                    <td>
                      {expense.type === 'journey'
                        ? `${expense.systemDistance?.toFixed(2) || 0} km`
                        : '-'
                      }
                    </td>
                    <td>
                      {expense.type === 'journey'
                        ? `${expense.manualDistance?.toFixed(2) || 0} km`
                        : '-'
                      }
                    </td>
                    <td>
                      {expense.type === 'journey' ? (
                        <span className={`variance-badge ${getVarianceColor(expense.variancePercentage || 0)}`}>
                          {(expense.variancePercentage || 0).toFixed(1)}%
                        </span>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td>₹{expense.amount?.toFixed(2) || 0}</td>
                    <td>
                      <span className={`status-badge status-${expense.status}`}>
                        {expense.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      ) : (
        <div className="table-container">
          {filteredApprovedExpenses.length === 0 ? (
            <div className="empty-state">
              <p>No approved expenses found matching the filters.</p>
            </div>
          ) : (
            <>
              <table className="expenses-table">
                <thead>
                  <tr>
                    <th>Expense ID</th>
                    <th>Employee</th>
                    <th>Journey Name</th>
                    <th>Submission Date</th>
                    <th>Approval Date</th>
                    <th>Category</th>
                    <th>Description</th>
                    <th>Amount</th>
                    <th>Receipts</th>
                    <th>Approval Notes</th>
                    <th>Bulk Approved</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredApprovedExpenses.map(expense => (
                    <tr
                      key={expense._id}
                      onClick={() => handleRowClick(expense)}
                      className="clickable-row"
                    >
                      <td className="expense-id">{expense._id.slice(-8)}</td>
                      <td>{expense.userId?.name || 'N/A'}</td>
                      <td>{expense.journeyId?.name || '-'}</td>
                      <td>{format(new Date(expense.date), 'dd-MM-yyyy')}</td>
                      <td>{expense.approvedAt ? format(new Date(expense.approvedAt), 'dd-MM-yyyy') : 'N/A'}</td>
                      <td className="capitalize">{expense.type}</td>
                      <td className="description-cell">{expense.description}</td>
                      <td>₹{(expense.approvedAmount || expense.amount)?.toFixed(2) || 0}</td>
                      <td>
                        {expense.attachments && expense.attachments.length > 0 ? (
                          <span className="receipt-badge">{expense.attachments.length} file(s)</span>
                        ) : (
                          'No receipts'
                        )}
                      </td>
                      <td className="notes-cell">{expense.adminNotes || '-'}</td>
                      <td>
                        {expense.bulkApproved ? (
                          <span className="bulk-badge">Yes</span>
                        ) : (
                          <span className="individual-badge">No</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="pagination-container">
                <button
                  className="btn btn-secondary"
                  onClick={() => handlePageChange(approvedFilters.page - 1)}
                  disabled={approvedFilters.page <= 1 || loading}
                >
                  Previous
                </button>
                <span className="page-info">
                  Page {approvedFilters.page}
                </span>
                <button
                  className="btn btn-secondary"
                  onClick={() => handlePageChange(approvedFilters.page + 1)}
                  disabled={filteredApprovedExpenses.length < approvedFilters.limit || loading}
                >
                  Next
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Expense Detail Modal */}
      {showModal && selectedExpense && (
        <ExpenseDetailModal
          expense={selectedExpense}
          onClose={handleCloseModal}
          onAction={handleExpenseAction}
        />
      )}
    </div>
  );
}

export default Approvals;

