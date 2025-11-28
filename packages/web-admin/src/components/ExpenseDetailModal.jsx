/**
 * Expense Detail Modal Component
 * Shows detailed expense information with approval/rejection options
 */

import React, { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { expenseAPI, settingsAPI } from '../services/api';
import './ExpenseDetailModal.css';

/**
 * Fetch global rate per km setting
 */
const fetchGlobalRatePerKm = async () => {
  try {
    const response = await settingsAPI.getByKey('RATE_PER_KM');
    return response.data.data.value;
  } catch (error) {
    console.error('Error fetching global rate:', error);
    return 8; // Default fallback
  }
};

/**
 * ExpenseDetailModal Component
 * @param {Object} props - Component props
 * @param {Object} props.expense - Expense object to display
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Function} props.onAction - Callback after approve/reject action
 */
function ExpenseDetailModal({ expense, onClose, onAction }) {
   const [selectedOption, setSelectedOption] = useState(expense.status === 'approved' ? (expense.approvedOption?.toString() || '1') : '1');
   const [adminDistance, setAdminDistance] = useState(expense.adminDistance?.toString() || '');
   const [adminNotes, setAdminNotes] = useState(expense.adminNotes || '');
   const [loading, setLoading] = useState(false);
   const [error, setError] = useState(null);
   const [journeyTotal, setJourneyTotal] = useState(null);
   const [journeyTotalLoading, setJourneyTotalLoading] = useState(false);
   const [globalRatePerKm, setGlobalRatePerKm] = useState(8);

  /**
   * Fetch journey total when modal opens for journey expenses
   */
  useEffect(() => {
    if (expense && expense.type === 'journey' && expense.journeyId) {
      fetchJourneyTotal();
    }
  }, [expense]);

  /**
   * Fetch global rate per km for calculations
   */
  useEffect(() => {
    const fetchGlobalRate = async () => {
      try {
        const rate = await fetchGlobalRatePerKm();
        setGlobalRatePerKm(rate);
      } catch (error) {
        console.error('Error fetching global rate:', error);
        setGlobalRatePerKm(8);
      }
    };

    fetchGlobalRate();
  }, []);

  /**
   * Fetch journey expense total from API
   */
  const fetchJourneyTotal = async () => {
    try {
      setJourneyTotalLoading(true);
      const response = await expenseAPI.getJourneyTotal(
        expense.journeyId._id,
        expense.status === 'pending' ? expense._id : null
      );
      setJourneyTotal(response.data.data);
    } catch (err) {
      console.error('Error fetching journey total:', err);
      // Don't show error to user, just log it
    } finally {
      setJourneyTotalLoading(false);
    }
  };

  /**
   * Get the approved amount - use stored value for approved expenses, calculate for pending
   */
  const getApprovedAmount = () => {
    // For already approved expenses, use the stored approvedAmount
    if (expense.status === 'approved' && expense.approvedAmount !== undefined) {
      return expense.approvedAmount;
    }

    // For pending expenses, calculate based on selected option
     if (expense.type !== 'journey') {
       return expense.amount;
     }

     const ratePerKm = globalRatePerKm; // Use global rate for calculations
     let distanceCost = 0;

    // Calculate distance-based cost
    if (selectedOption === '1') {
      distanceCost = (expense.systemDistance || 0) * ratePerKm;
    } else if (selectedOption === '2') {
      distanceCost = (expense.manualDistance || 0) * ratePerKm;
    } else if (selectedOption === '3') {
      distanceCost = (parseFloat(adminDistance) || 0) * ratePerKm;
    }

    // For journey expenses, add the expense amount to the distance cost
    return expense.amount + distanceCost;
  };

  /**
   * Handle approve action
   */
  const handleApprove = async () => {
    try {
      setLoading(true);
      setError(null);

      const payload = {
        adminNotes: adminNotes.trim() || undefined
      };

      // For journey expenses, include distance option
      if (expense.type === 'journey') {
        payload.approvedOption = parseInt(selectedOption);

        if (selectedOption === '3') {
          const distance = parseFloat(adminDistance);
          if (!distance || distance <= 0) {
            setError('Please enter a valid admin distance');
            setLoading(false);
            return;
          }
          payload.adminDistance = distance;
        }
      }

      await expenseAPI.approve(expense._id, payload);
      alert('Expense approved successfully');
      onAction();
      onClose();
    } catch (err) {
      console.error('Error approving expense:', err);
      setError(err.response?.data?.message || 'Failed to approve expense');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle reject action
   */
  const handleReject = async () => {
    if (!adminNotes.trim()) {
      setError('Please provide a reason for rejection');
      return;
    }

    if (!window.confirm('Are you sure you want to reject this expense?')) {
      return;
    }

    try {
      setLoading(true);
      setError(null);

      await expenseAPI.reject(expense._id, {
        adminNotes: adminNotes.trim()
      });

      alert('Expense rejected successfully');
      onAction();
      onClose();
    } catch (err) {
      console.error('Error rejecting expense:', err);
      setError(err.response?.data?.message || 'Failed to reject expense');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get Google Maps Static API URL for journey map
   */
  const getMapUrl = () => {
    if (expense.type !== 'journey' || !expense.startLocation || !expense.endLocation) {
      return null;
    }

    const { latitude: startLat, longitude: startLng } = expense.startLocation;
    const { latitude: endLat, longitude: endLng } = expense.endLocation;
    
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'YOUR_API_KEY';
    const size = '600x300';
    const markers = `markers=color:green|label:S|${startLat},${startLng}&markers=color:red|label:E|${endLat},${endLng}`;
    const path = `path=color:0x0000ff|weight:3|${startLat},${startLng}|${endLat},${endLng}`;
    
    return `https://maps.googleapis.com/maps/api/staticmap?${markers}&${path}&size=${size}&key=${apiKey}`;
  };

  const mapUrl = getMapUrl();
  const approvedAmount = getApprovedAmount();

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Expense Details</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        {error && <div className="error-message">{error}</div>}

        <div className="modal-body">
          {/* Basic Information */}
          <div className="info-section">
            <h3>Basic Information</h3>
            <div className="info-grid">
              <div className="info-item">
                <label>Employee:</label>
                <span>{expense.userId?.name || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Date:</label>
                <span>{format(new Date(expense.date), 'dd-MM-yyyy')}</span>
              </div>
              <div className="info-item">
                <label>Type:</label>
                <span className="capitalize">{expense.type}</span>
              </div>
              <div className="info-item">
                <label>Status:</label>
                <span className={`status-badge status-${expense.status}`}>
                  {expense.status}
                </span>
              </div>
              {expense.type !== 'journey' && (
                <div className="info-item">
                  <label>Category:</label>
                  <span className="capitalize">{expense.category || 'N/A'}</span>
                </div>
              )}
              <div className="info-item">
                <label>Description:</label>
                <span>{expense.description || 'N/A'}</span>
              </div>
            </div>
          </div>

          {/* Journey Map (if journey type) */}
          {expense.type === 'journey' && mapUrl && (
            <div className="info-section">
              <h3>Journey Map</h3>
              <img src={mapUrl} alt="Journey Map" className="journey-map" />
            </div>
          )}

          {/* Journey Details (if journey type) */}
          {expense.type === 'journey' && (
            <div className="info-section">
              <h3>Journey Details</h3>
              <div className="info-grid">
                {expense.journeyId && (
                  <div className="info-item">
                    <label>Journey Name:</label>
                    <span>{expense.journeyId.name || 'N/A'}</span>
                  </div>
                )}
                <div className="info-item">
                  <label>Start Address:</label>
                  <span>{expense.startAddress || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>End Address:</label>
                  <span>{expense.endAddress || 'N/A'}</span>
                </div>
                <div className="info-item">
                  <label>GPS Status:</label>
                  <span>{expense.gpsOffline ? 'Offline' : 'Online'}</span>
                </div>
              </div>

              {/* Journey Expense Total */}
              {journeyTotal && (
                <div className="journey-total-section">
                  <h4>Journey Expense Summary</h4>
                  <div className="journey-total-grid">
                    <div className="total-item">
                      <label>Approved Expenses:</label>
                      <span className="amount approved">₹{journeyTotal.approvedTotal?.toFixed(2) || 0}</span>
                      <span className="count">({journeyTotal.approvedCount || 0} expenses)</span>
                    </div>
                    {journeyTotal.pendingAmount > 0 && (
                      <div className="total-item">
                        <label>This Expense (Pending):</label>
                        <span className="amount pending">₹{journeyTotal.pendingAmount?.toFixed(2) || 0}</span>
                      </div>
                    )}
                    <div className="total-item total-row">
                      <label><strong>Total Journey Cost:</strong></label>
                      <span className="amount total">₹{journeyTotal.totalAmount?.toFixed(2) || 0}</span>
                    </div>
                  </div>
                </div>
              )}
              {journeyTotalLoading && (
                <div className="journey-total-loading">
                  <p>Loading journey totals...</p>
                </div>
              )}

              {/* Distance Comparison Table */}
              <h4>Distance Options</h4>
              <table className="distance-table">
                <thead>
                  <tr>
                    <th>Option</th>
                    <th>Source</th>
                    <th>Distance (km)</th>
                    <th>Total Amount (₹)</th>
                    <th>Select</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={(expense.status === 'approved' ? expense.approvedOption === 1 : selectedOption === '1') ? 'selected-row' : ''}>
                    <td>Option 1</td>
                    <td>System Calculated</td>
                    <td>{expense.systemDistance?.toFixed(2) || 0}</td>
                    <td>₹{(expense.amount + ((expense.systemDistance || 0) * globalRatePerKm)).toFixed(2)}</td>
                    <td>
                      {expense.status === 'approved' ? (
                        expense.approvedOption === 1 ? '✓' : ''
                      ) : (
                        <input
                          type="radio"
                          name="distanceOption"
                          value="1"
                          checked={selectedOption === '1'}
                          onChange={(e) => setSelectedOption(e.target.value)}
                          disabled={expense.status !== 'pending'}
                        />
                      )}
                    </td>
                  </tr>
                  <tr className={(expense.status === 'approved' ? expense.approvedOption === 2 : selectedOption === '2') ? 'selected-row' : ''}>
                    <td>Option 2</td>
                    <td>Manual Entry</td>
                    <td>{expense.manualDistance?.toFixed(2) || 0}</td>
                    <td>₹{(expense.amount + ((expense.manualDistance || 0) * globalRatePerKm)).toFixed(2)}</td>
                    <td>
                      {expense.status === 'approved' ? (
                        expense.approvedOption === 2 ? '✓' : ''
                      ) : (
                        <input
                          type="radio"
                          name="distanceOption"
                          value="2"
                          checked={selectedOption === '2'}
                          onChange={(e) => setSelectedOption(e.target.value)}
                          disabled={expense.status !== 'pending'}
                        />
                      )}
                    </td>
                  </tr>
                  <tr className={(expense.status === 'approved' ? expense.approvedOption === 3 : selectedOption === '3') ? 'selected-row' : ''}>
                    <td>Option 3</td>
                    <td>Admin Override</td>
                    <td>
                      {expense.status === 'approved' && expense.approvedOption === 3 ? (
                        expense.adminDistance?.toFixed(2) || 0
                      ) : (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={adminDistance}
                          onChange={(e) => setAdminDistance(e.target.value)}
                          placeholder="Enter distance"
                          className="admin-distance-input"
                          disabled={expense.status !== 'pending'}
                        />
                      )}
                    </td>
                    <td>₹{(expense.amount + ((expense.status === 'approved' && expense.approvedOption === 3 ? expense.adminDistance : parseFloat(adminDistance) || 0) * globalRatePerKm)).toFixed(2)}</td>
                    <td>
                      {expense.status === 'approved' ? (
                        expense.approvedOption === 3 ? '✓' : ''
                      ) : (
                        <input
                          type="radio"
                          name="distanceOption"
                          value="3"
                          checked={selectedOption === '3'}
                          onChange={(e) => setSelectedOption(e.target.value)}
                          disabled={expense.status !== 'pending'}
                        />
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>

              <div className="variance-info">
                <strong>Variance:</strong> {(expense.variancePercentage || 0).toFixed(2)}%
              </div>
            </div>
          )}

          {/* Proof Attachments */}
          {expense.attachments && expense.attachments.length > 0 && (
            <div className="info-section">
              <h3>Proof Attachments</h3>
              <div className="attachments-grid">
                {expense.attachments.map((attachment, index) => (
                  <div key={index} className="attachment-item">
                    {attachment.url.match(/\.(jpg|jpeg|png|gif)$/i) ? (
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer">
                        <img src={attachment.url} alt={`Proof ${index + 1}`} className="proof-image" />
                      </a>
                    ) : (
                      <a href={attachment.url} target="_blank" rel="noopener noreferrer" className="proof-link">
                        📄 {attachment.filename || `Document ${index + 1}`}
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Admin Notes */}
          <div className="info-section">
            <h3>Admin Notes</h3>
            <textarea
              className="admin-notes-textarea"
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add notes (required for rejection)..."
              rows="4"
              disabled={expense.status !== 'pending'}
            />
          </div>

          {/* Amount Summary */}
          <div className="info-section">
            <div className="amount-summary">
              <div className="amount-row">
                <span>Original Amount:</span>
                <strong>₹{expense.amount?.toFixed(2) || 0}</strong>
              </div>
              {expense.status === 'approved' && expense.approvedAmount && (
                <div className="amount-row">
                  <span>Approved Amount:</span>
                  <strong className="approved-amount">₹{expense.approvedAmount.toFixed(2)}</strong>
                </div>
              )}
              {expense.status === 'pending' && expense.type === 'journey' && (
                <div className="amount-row">
                  <span>Calculated Amount (based on selected option):</span>
                  <strong className="approved-amount">₹{approvedAmount.toFixed(2)}</strong>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        {expense.status === 'pending' && (
          <div className="modal-footer">
            <button
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              className="btn btn-danger"
              onClick={handleReject}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Reject'}
            </button>
            <button
              className="btn btn-success"
              onClick={handleApprove}
              disabled={loading}
            >
              {loading ? 'Processing...' : 'Approve'}
            </button>
          </div>
        )}

        {expense.status !== 'pending' && (
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={onClose}>
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExpenseDetailModal;

