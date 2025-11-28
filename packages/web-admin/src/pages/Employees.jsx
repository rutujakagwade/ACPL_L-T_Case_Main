/**
 * Employees Page Component
 * Displays employee management interface with full CRUD operations
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeeAPI } from '../services/api';
import './Employees.css';

/**
 * Employees Component
 * Main employee management interface
 */
function Employees() {
  const { isAdmin, isSuperAdmin, isAdminOrSuperAdmin, user } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [admins, setAdmins] = useState([]); // For assignedTo dropdown
  const [filteredEmployees, setFilteredEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);

  // Filter states
  const [filters, setFilters] = useState({
    search: '',
    role: '',
    isActive: '',
    assignedTo: '' // New filter for assigned admin
  });

  // Form states
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    employeeId: '',
    password: '',
    role: 'user',
    assignedTo: '', // New field for RBAC
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      accountHolderName: ''
    },
    upiId: '',
    isActive: true
  });
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState(null);
  const [generatedPassword, setGeneratedPassword] = useState(null);

  /**
   * Fetch employees and admins on component mount
   */
  useEffect(() => {
    fetchEmployees();
    if (isSuperAdmin()) {
      fetchAdmins(); // Only super admin needs admin list for assignment
    }
  }, []);

  /**
   * Apply filters when employees or filters change
   */
  useEffect(() => {
    applyFilters();
  }, [employees, filters]);

  /**
   * Fetch employees from API
   */
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await employeeAPI.getAll();
      setEmployees(response.data.data.employees || []);
    } catch (err) {
      console.error('Error fetching employees:', err);
      setError(err.response?.data?.message || 'Failed to load employees');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Fetch admins for assignedTo dropdown (Super Admin only)
   */
  const fetchAdmins = async () => {
    try {
      const response = await employeeAPI.getAll();
      const allEmployees = response.data.data.employees || [];
      // Filter for admin and superadmin roles
      const adminList = allEmployees.filter(emp =>
        emp.role === 'admin' || emp.role === 'superadmin'
      );
      setAdmins(adminList);
    } catch (err) {
      console.error('Error fetching admins:', err);
    }
  };

  /**
   * Apply filters to employees list
   */
  const applyFilters = () => {
    let filtered = [...employees];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(employee =>
        employee.name.toLowerCase().includes(searchTerm) ||
        employee.email.toLowerCase().includes(searchTerm) ||
        employee.employeeId.toLowerCase().includes(searchTerm)
      );
    }

    // Role filter
    if (filters.role) {
      filtered = filtered.filter(employee => employee.role === filters.role);
    }

    // Active status filter
    if (filters.isActive !== '') {
      const isActiveFilter = filters.isActive === 'true';
      filtered = filtered.filter(employee => employee.isActive === isActiveFilter);
    }

    // Assigned To filter (Super Admin only)
    if (filters.assignedTo) {
      if (filters.assignedTo === 'unassigned') {
        filtered = filtered.filter(employee => !employee.assignedTo);
      } else {
        filtered = filtered.filter(employee =>
          employee.assignedTo?._id === filters.assignedTo ||
          employee.assignedTo === filters.assignedTo
        );
      }
    }

    setFilteredEmployees(filtered);
  };

  /**
   * Handle filter change
   */
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  /**
   * Reset form data
   */
  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      employeeId: '',
      password: '',
      role: 'user',
      assignedTo: '',
      bankDetails: {
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        accountHolderName: ''
      },
      upiId: '',
      isActive: true
    });
    setGeneratedPassword(null);
    setFormError(null);
  };

  /**
   * Open create modal
   */
  const handleCreate = () => {
    setEditingEmployee(null);
    resetForm();
    setShowModal(true);
  };

  /**
    * Open details modal
    */
  const handleViewDetails = (employee) => {
    setSelectedEmployee(employee);
    setShowDetailsModal(true);
  };

  /**
    * Open edit modal
    */
  const handleEdit = (employee) => {
    setEditingEmployee(employee);
    setFormData({
      name: employee.name || '',
      email: employee.email || '',
      employeeId: employee.employeeId || '',
      password: '', // Don't populate password
      role: employee.role || 'user',
      assignedTo: employee.assignedTo?._id || employee.assignedTo || '',
      bankDetails: employee.bankDetails || {
        accountNumber: '',
        ifscCode: '',
        bankName: '',
        accountHolderName: ''
      },
      upiId: employee.upiId || '',
      isActive: employee.isActive !== undefined ? employee.isActive : true
    });
    setShowModal(true);
  };

  /**
   * Handle form submission
   */
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setFormLoading(true);
      setFormError(null);

      // Prepare data to send - exclude assignedTo for non-user roles and empty employeeId
      const submitData = { ...formData };
      if (formData.role !== 'user') {
        delete submitData.assignedTo;
      }
      if (!submitData.employeeId || !submitData.employeeId.trim()) {
        delete submitData.employeeId;
      }

      if (editingEmployee) {
        // Update existing employee
        await employeeAPI.update(editingEmployee._id, submitData);
        alert('Employee updated successfully');
      } else {
        // Create new employee
        const response = await employeeAPI.create(submitData);
        if (response.data.data.generatedPassword) {
          setGeneratedPassword(response.data.data.generatedPassword);
        }
        alert('Employee created successfully');
      }

      setShowModal(false);
      resetForm();
      await fetchEmployees();
    } catch (err) {
      console.error('Error saving employee:', err);
      setFormError(err.response?.data?.message || 'Failed to save employee');
    } finally {
      setFormLoading(false);
    }
  };

  /**
   * Handle delete confirmation
   */
  const handleDelete = (employee) => {
    setShowDeleteConfirm(employee);
  };

  /**
   * Confirm delete
   */
  const confirmDelete = async () => {
    try {
      setFormLoading(true);
      await employeeAPI.delete(showDeleteConfirm._id);
      alert('Employee deleted successfully');
      setShowDeleteConfirm(null);
      await fetchEmployees();
    } catch (err) {
      console.error('Error deleting employee:', err);
      alert(err.response?.data?.message || 'Failed to delete employee');
    } finally {
      setFormLoading(false);
    }
  };

  /**
   * Close modal
   */
  const closeModal = () => {
    setShowModal(false);
    setEditingEmployee(null);
    resetForm();
  };

  // Redirect if not admin or super admin
  if (!isAdminOrSuperAdmin()) {
    return (
      <div className="page">
        <h1>Access Denied</h1>
        <p>You must be an admin or super admin to access this page.</p>
      </div>
    );
  }

  if (loading && employees.length === 0) {
    return (
      <div className="page">
        <div className="loading">Loading employees...</div>
      </div>
    );
  }

  return (
    <div className="employees-page">
      <div className="page-header">
        <h1>Employee Management</h1>
        <button className="btn btn-primary" onClick={handleCreate}>
          Add Employee
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Filters */}
      <div className="filters-container">
        <div className="filter-group">
          <label>Search:</label>
          <input
            type="text"
            placeholder="Search by name, email, or employee ID..."
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Role:</label>
          <select
            value={filters.role}
            onChange={(e) => handleFilterChange('role', e.target.value)}
          >
            <option value="">All Roles</option>
            <option value="superadmin">Super Admin</option>
            <option value="admin">Admin</option>
            <option value="user">User</option>
          </select>
        </div>

        <div className="filter-group">
          <label>Status:</label>
          <select
            value={filters.isActive}
            onChange={(e) => handleFilterChange('isActive', e.target.value)}
          >
            <option value="">All Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>

        {/* Assigned To Filter - Super Admin Only */}
        {isSuperAdmin() && (
          <div className="filter-group">
            <label>Assigned To:</label>
            <select
              value={filters.assignedTo}
              onChange={(e) => handleFilterChange('assignedTo', e.target.value)}
            >
              <option value="">All Assignments</option>
              <option value="unassigned">Unassigned</option>
              {admins.map(admin => (
                <option key={admin._id} value={admin._id}>
                  {admin.name} ({admin.role})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Employees Table */}
      <div className="table-container">
        {filteredEmployees.length === 0 ? (
          <div className="empty-state">
            <p>No employees found matching the filters.</p>
          </div>
        ) : (
          <table className="employees-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Employee ID</th>
                <th>Role</th>
                {isSuperAdmin() && <th>Assigned To</th>}
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.map(employee => (
                <tr
                  key={employee._id}
                  className="employee-row"
                  onClick={() => handleViewDetails(employee)}
                >
                  <td>{employee.name}</td>
                  <td>{employee.email}</td>
                  <td>{employee.employeeId}</td>
                  <td>
                    <span className={`role-badge role-${employee.role}`}>
                      {employee.role === 'superadmin' ? 'Super Admin' :
                       employee.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </td>
                  {isSuperAdmin() && (
                    <td>
                      {employee.role === 'user' ? (
                        employee.assignedTo ? (
                          <span className="assigned-to">
                            {employee.assignedTo.name || 'Unknown'}
                          </span>
                        ) : (
                          <span className="unassigned">Unassigned</span>
                        )
                      ) : (
                        <span className="not-applicable">N/A</span>
                      )}
                    </td>
                  )}
                  <td>
                    <span className={`status-badge ${employee.isActive ? 'active' : 'inactive'}`}>
                      {employee.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>{new Date(employee.createdAt).toLocaleDateString()}</td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn btn-secondary btn-small"
                        onClick={() => handleEdit(employee)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn btn-danger btn-small"
                        onClick={() => handleDelete(employee)}
                        disabled={employee._id === user?.id || employee._id === user?._id}
                        title={employee._id === user?.id || employee._id === user?._id ? 'Cannot delete yourself' : ''}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h2>{editingEmployee ? 'Edit Employee' : 'Add New Employee'}</h2>
              <button className="modal-close" onClick={closeModal}>×</button>
            </div>

            <form onSubmit={handleSubmit} className="employee-form">
              {formError && <div className="error-message">{formError}</div>}

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="name">Full Name *</label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="email">Email *</label>
                  <input
                    type="email"
                    id="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="employeeId">Employee ID</label>
                  <input
                    type="text"
                    id="employeeId"
                    value={formData.employeeId}
                    onChange={(e) => setFormData(prev => ({ ...prev, employeeId: e.target.value.toUpperCase() }))}
                    placeholder="Auto-generated if empty"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="role">Role *</label>
                  <select
                    id="role"
                    value={formData.role}
                    onChange={(e) => setFormData(prev => ({ ...prev, role: e.target.value }))}
                    required
                    disabled={!isSuperAdmin() && editingEmployee} // Only super admin can change roles
                  >
                    <option value="user">User</option>
                    <option value="admin">Admin</option>
                    {isSuperAdmin() && <option value="superadmin">Super Admin</option>}
                  </select>
                  {!isSuperAdmin() && editingEmployee && (
                    <small className="form-hint">Only Super Admin can change roles</small>
                  )}
                </div>
              </div>

              {/* Assigned To Field - Super Admin Only, User Role Only */}
              {isSuperAdmin() && formData.role === 'user' && (
                <div className="form-group">
                  <label htmlFor="assignedTo">Assigned To (Admin/Manager)</label>
                  <select
                    id="assignedTo"
                    value={formData.assignedTo}
                    onChange={(e) => setFormData(prev => ({ ...prev, assignedTo: e.target.value }))}
                  >
                    <option value="">-- Select Admin --</option>
                    {admins.map(admin => (
                      <option key={admin._id} value={admin._id}>
                        {admin.name} ({admin.email}) - {admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                      </option>
                    ))}
                  </select>
                  <small className="form-hint">
                    {editingEmployee
                      ? 'Leave empty to keep current assignment or change to another admin'
                      : 'Leave empty for auto-assignment (if created by admin) or manual assignment later'}
                  </small>
                </div>
              )}

              {/* Info message for regular admins */}
              {isAdmin() && !isSuperAdmin() && formData.role === 'user' && !editingEmployee && (
                <div className="info-message">
                  <strong>Note:</strong> This user will be automatically assigned to you.
                </div>
              )}

              {!editingEmployee && (
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    placeholder="Auto-generated if empty"
                  />
                  <small className="form-hint">Leave empty to auto-generate a secure password</small>
                  <small className="form-hint">
                    Password must contain: Minimum 8 characters, at least 1 uppercase letter, at least 1 lowercase letter, at least 1 number
                  </small>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="upiId">UPI ID</label>
                <input
                  type="text"
                  id="upiId"
                  value={formData.upiId}
                  onChange={(e) => setFormData(prev => ({ ...prev, upiId: e.target.value }))}
                  placeholder="e.g., user@paytm"
                />
              </div>

              <div className="form-section">
                <h3>Bank Details (Optional)</h3>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="accountNumber">Account Number</label>
                    <input
                      type="text"
                      id="accountNumber"
                      value={formData.bankDetails.accountNumber}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, accountNumber: e.target.value }
                      }))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="ifscCode">IFSC Code</label>
                    <input
                      type="text"
                      id="ifscCode"
                      value={formData.bankDetails.ifscCode}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, ifscCode: e.target.value.toUpperCase() }
                      }))}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="bankName">Bank Name</label>
                    <input
                      type="text"
                      id="bankName"
                      value={formData.bankDetails.bankName}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, bankName: e.target.value }
                      }))}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="accountHolderName">Account Holder Name</label>
                    <input
                      type="text"
                      id="accountHolderName"
                      value={formData.bankDetails.accountHolderName}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        bankDetails: { ...prev.bankDetails, accountHolderName: e.target.value }
                      }))}
                    />
                  </div>
                </div>
              </div>

              <div className="form-group checkbox-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData(prev => ({ ...prev, isActive: e.target.checked }))}
                  />
                  <span>Active Account</span>
                </label>
              </div>

              {generatedPassword && (
                <div className="generated-password">
                  <strong>Generated Password:</strong> {generatedPassword}
                  <br />
                  <small>Please save this password and share it with the employee.</small>
                </div>
              )}

              <div className="form-actions">
                <button type="button" className="btn btn-secondary" onClick={closeModal}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                  {formLoading ? 'Saving...' : (editingEmployee ? 'Update Employee' : 'Create Employee')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Employee Details Modal */}
      {showDetailsModal && selectedEmployee && (
        <div className="modal-overlay">
          <div className="modal-content details-modal">
            <div className="modal-header">
              <h2>Employee Details</h2>
              <button className="modal-close" onClick={() => setShowDetailsModal(false)}>×</button>
            </div>

            <div className="employee-details">
              <div className="details-section">
                <h3>Basic Information</h3>
                <div className="details-grid">
                  <div className="detail-item">
                    <label>Full Name:</label>
                    <span>{selectedEmployee.name}</span>
                  </div>
                  <div className="detail-item">
                    <label>Email:</label>
                    <span>{selectedEmployee.email}</span>
                  </div>
                  <div className="detail-item">
                    <label>Employee ID:</label>
                    <span>{selectedEmployee.employeeId || 'Not assigned'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Role:</label>
                    <span>
                      {selectedEmployee.role === 'superadmin' ? 'Super Admin' :
                       selectedEmployee.role === 'admin' ? 'Admin' : 'User'}
                    </span>
                  </div>
                  <div className="detail-item">
                    <label>Status:</label>
                    <span className={`status-badge ${selectedEmployee.isActive ? 'active' : 'inactive'}`}>
                      {selectedEmployee.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  {isAdminOrSuperAdmin() && (
                    <div className="detail-item">
                      <label>Password:</label>
                      <span className="password-field">
                        {selectedEmployee.password || '••••••••'}
                        <button
                          className="btn btn-secondary btn-small password-reveal-btn"
                          onClick={async () => {
                            if (window.confirm(`Are you sure you want to reset the password for ${selectedEmployee.name}?\n\nThis will generate a new random password.`)) {
                              try {
                                const response = await employeeAPI.resetPassword(selectedEmployee._id);
                                if (response.data.success) {
                                  const newPassword = response.data.data.newPassword;
                                  alert(`🔑 Password Reset Successful!\n\nNew password for ${selectedEmployee.name}:\n\n${newPassword}\n\n⚠️ Please save this password and share it with the employee securely.`);
                                }
                              } catch (error) {
                                console.error('Password reset error:', error);
                                alert('❌ Failed to reset password. Please try again.');
                              }
                            }
                          }}
                          title="Reset employee password"
                        >
                          🔑
                        </button>
                      </span>
                    </div>
                  )}
                  <div className="detail-item">
                    <label>Created:</label>
                    <span>{new Date(selectedEmployee.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="detail-item">
                    <label>Last Updated:</label>
                    <span>{new Date(selectedEmployee.updatedAt).toLocaleString()}</span>
                  </div>
                  {isSuperAdmin() && selectedEmployee.role === 'user' && (
                    <div className="detail-item">
                      <label>Assigned To:</label>
                      <span>
                        {selectedEmployee.assignedTo ? (
                          selectedEmployee.assignedTo.name || 'Unknown'
                        ) : (
                          'Unassigned'
                        )}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="details-section">
                <h3>Payment Information</h3>
                <div className="details-grid">
                  <div className="detail-item">
                    <label>UPI ID:</label>
                    <span>{selectedEmployee.upiId || 'Not provided'}</span>
                  </div>
                </div>
              </div>

              <div className="details-section">
                <h3>Bank Details</h3>
                <div className="details-grid">
                  <div className="detail-item">
                    <label>Account Number:</label>
                    <span>{selectedEmployee.bankDetails?.accountNumber || 'Not provided'}</span>
                  </div>
                  <div className="detail-item">
                    <label>IFSC Code:</label>
                    <span>{selectedEmployee.bankDetails?.ifscCode || 'Not provided'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Bank Name:</label>
                    <span>{selectedEmployee.bankDetails?.bankName || 'Not provided'}</span>
                  </div>
                  <div className="detail-item">
                    <label>Account Holder Name:</label>
                    <span>{selectedEmployee.bankDetails?.accountHolderName || 'Not provided'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDetailsModal(false)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setShowDetailsModal(false);
                  handleEdit(selectedEmployee);
                }}
              >
                Edit Employee
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content delete-modal">
            <div className="modal-header">
              <h2>Delete Employee</h2>
              <button className="modal-close" onClick={() => setShowDeleteConfirm(null)}>×</button>
            </div>

            <div className="delete-confirmation">
              <p>Are you sure you want to delete <strong>{showDeleteConfirm.name}</strong>?</p>
              <p className="delete-warning">
                This action cannot be undone. The employee account will be deactivated.
              </p>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setShowDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn btn-danger"
                onClick={confirmDelete}
                disabled={formLoading}
              >
                {formLoading ? 'Deleting...' : 'Delete Employee'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;