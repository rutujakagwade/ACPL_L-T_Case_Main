/**
 * Balance Management Page Component
 * Allows admins to add balance to employee accounts
 */

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { employeeAPI, advanceAPI } from '../services/api';
import './Balances.css';

const Balances = () => {
   const { isAdminOrSuperAdmin } = useAuth();
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer');
  const [transactionReference, setTransactionReference] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const response = await employeeAPI.getAll();
      setEmployees(response.data.data.employees || []);
    } catch (err) {
      console.error('Failed to fetch employees:', err);
      setError('Failed to load employees');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedEmployee || !amount) {
      setError('Please select an employee and enter an amount');
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      setError('Please enter a valid positive amount');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      setSuccess(null);

      const response = await advanceAPI.create({
        userId: selectedEmployee,
        amount: amountNum,
        description: description.trim() || 'Balance addition',
        paymentMethod,
        transactionReference: transactionReference.trim() || undefined
      });

      const responseData = response.data.data;
      const reconciliationMsg = responseData.reconciliationNote
        ? ` ${responseData.reconciliationNote}`
        : '';

      setSuccess(`Successfully added ₹${amountNum} to ${getEmployeeName(selectedEmployee)}'s account.${reconciliationMsg}`);

      // Reset form
      setSelectedEmployee('');
      setAmount('');
      setDescription('');
      setTransactionReference('');

      // Refresh employees to show updated balance
      await fetchEmployees();

    } catch (err) {
      console.error('Failed to add balance:', err);
      setError(err.response?.data?.message || 'Failed to add balance');
    } finally {
      setLoading(false);
    }
  };

  const getEmployeeName = (employeeId) => {
    const employee = employees.find(emp => emp._id === employeeId);
    return employee ? employee.name : 'Unknown Employee';
  };

  const getEmployeeBalance = (employeeId) => {
    const employee = employees.find(emp => emp._id === employeeId);
    return employee ? employee.advanceBalance || 0 : 0;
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

  return (
    <div className="balances-page">
      <div className="page-header">
        <h1>Balance Management</h1>
        <p>Add balance to employee accounts for expense approvals</p>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="balances-content">
        {/* Add Balance Form */}
        <div className="balance-form-section">
          <h2>Add Balance</h2>
          <form onSubmit={handleSubmit} className="balance-form">
            <div className="form-group">
              <label htmlFor="employee">Select Employee *</label>
              <select
                id="employee"
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                required
              >
                <option value="">Choose an employee...</option>
                {employees.map(employee => (
                  <option key={employee._id} value={employee._id}>
                    {employee.name} ({employee.employeeId}) - Current Balance: ₹{employee.advanceBalance || 0}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="amount">Amount (₹) *</label>
              <input
                type="number"
                id="amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Enter amount"
                min="0.01"
                step="0.01"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="description">Description</label>
              <input
                type="text"
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Balance addition description"
              />
            </div>

            <div className="form-group">
              <label htmlFor="paymentMethod">Payment Method</label>
              <select
                id="paymentMethod"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                <option value="cash">Cash</option>
                <option value="bank_transfer">Bank Transfer</option>
                <option value="upi">UPI</option>
                <option value="cheque">Cheque</option>
                <option value="other">Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="transactionReference">Transaction Reference</label>
              <input
                type="text"
                id="transactionReference"
                value={transactionReference}
                onChange={(e) => setTransactionReference(e.target.value)}
                placeholder="Transaction ID, cheque number, etc."
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Adding Balance...' : 'Add Balance'}
            </button>
          </form>
        </div>

        {/* Employee Balances Overview */}
        <div className="balances-overview-section">
          <h2>Employee Balances</h2>
          {employees.length > 0 ? (
            <div className="balances-table-container">
              <table className="balances-table">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Employee ID</th>
                    <th>Email</th>
                    <th>Current Balance</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {employees.map(employee => (
                    <tr key={employee._id}>
                      <td>{employee.name}</td>
                      <td>{employee.employeeId}</td>
                      <td>{employee.email}</td>
                      <td className={`balance-amount ${employee.advanceBalance < 0 ? 'negative' : employee.advanceBalance === 0 ? 'zero' : 'positive'}`}>
                        ₹{employee.advanceBalance || 0}
                      </td>
                      <td>
                        <span className={`status-badge ${employee.isActive ? 'active' : 'inactive'}`}>
                          {employee.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="no-employees">
              <p>No employees found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Balances;