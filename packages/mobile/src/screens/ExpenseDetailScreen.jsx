/**
 * Expense Detail Screen Component
 * Shows detailed information about a specific expense
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

const ExpenseDetailScreen = ({ route, navigation }) => {
  const { expense } = route.params || {};

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return '#ECC94B'; // Yellow
      case 'approved':
        return '#48BB78'; // Green
      case 'rejected':
        return '#F56565'; // Red
      default:
        return '#A0AEC0'; // Gray
    }
  };

  const getTypeIcon = (type) => {
    const map = {
      journey: 'navigate',
      food: 'restaurant',
      accessories: 'briefcase',
      other: 'receipt',
    };
    return map[type] || 'receipt';
  };

  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  const formatCurrency = (amount) => {
    const numAmount = Number(amount);
    if (isNaN(numAmount)) {
      return '₹0.00';
    }
    return `₹${numAmount.toFixed(2)}`;
  };

  const toStringSafe = (value, fallback = 'N/A') => {
    if (value === null || value === undefined || value === '') return fallback;
    if (typeof value === 'object') {
      return fallback;
    }
    return String(value);
  };

  const isJourneyExpense = expense?.type === 'journey';

  // Safety check for expense object
  if (!expense) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Expense Details</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View style={styles.content}>
          <Text
            style={{
              textAlign: 'center',
              marginTop: 50,
              fontSize: 16,
              color: '#718096',
            }}
          >
            Expense data not available
          </Text>
        </View>
      </View>
    );
  }

  const currentStatus = expense.status || 'pending';
  const statusColor = getStatusColor(currentStatus);

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>

        <Text style={styles.headerTitle}>Expense Details</Text>

        <View style={styles.headerActions}>
          {currentStatus === 'pending' && (
            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('ExpenseEdit', { expense })}
            >
              <Ionicons name="pencil" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      <View style={styles.content}>
        {/* Status Badge */}
        <View style={styles.statusSection}>
          <View
            style={[
              styles.statusBadge,
              { backgroundColor: statusColor + '20' },
            ]}
          >
            <Ionicons
              name={
                currentStatus === 'pending'
                  ? 'time'
                  : currentStatus === 'approved'
                  ? 'checkmark-circle'
                  : currentStatus === 'rejected'
                  ? 'close-circle'
                  : 'help-circle'
              }
              size={20}
              color={statusColor}
            />
            <Text style={[styles.statusText, { color: statusColor }]}>
              {String(currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1))}
            </Text>
          </View>
        </View>

        {/* Expense Type */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expense Type</Text>
          <View style={styles.typeContainer}>
            <Ionicons
              name={getTypeIcon(expense.type)}
              size={24}
              color="#4299E1"
            />
            <Text style={styles.typeText}>
              {String((expense.type || 'other').charAt(0).toUpperCase() +
                (expense.type || 'other').slice(1))}
            </Text>
          </View>
        </View>

        {/* Journey Route (for journey expenses) */}
        {isJourneyExpense && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Journey Route</Text>
            <View style={styles.routeSection}>
              <View style={styles.locationContainer}>
                <Ionicons name="location" size={20} color="#48BB78" />
                <View style={styles.locationDetails}>
                  <Text style={styles.locationLabel}>From</Text>
                  <Text style={styles.locationAddress}>
                    {String(toStringSafe(
                      expense.startAddress,
                      'Address not available'
                    ))}
                  </Text>
                </View>
              </View>

              <View style={styles.arrowContainer}>
                <Ionicons name="arrow-down" size={20} color="#CBD5E0" />
              </View>

              <View style={styles.locationContainer}>
                <Ionicons name="location" size={20} color="#F56565" />
                <View style={styles.locationDetails}>
                  <Text style={styles.locationLabel}>To</Text>
                  <Text style={styles.locationAddress}>
                    {String(toStringSafe(
                      expense.endAddress,
                      'Address not available'
                    ))}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        )}

        {/* Expense Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expense Details</Text>
          <View style={styles.detailsGrid}>
            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Description:</Text>
              <Text style={styles.detailValue}>
                {String(toStringSafe(expense.description, 'No description'))}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Date:</Text>
              <Text style={styles.detailValue}>
                {String(formatDateTime(expense.date || new Date()))}
              </Text>
            </View>

            <View style={styles.detailItem}>
              <Text style={styles.detailLabel}>Submitted:</Text>
              <Text style={styles.detailValue}>
                {String(formatDateTime(expense.submittedAt || new Date()))}
              </Text>
            </View>
          </View>
        </View>

        {/* Distance Information (for journey expenses) */}
        {isJourneyExpense && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Distance Information</Text>
            <View style={styles.distanceGrid}>
              {expense.systemDistance &&
                !isNaN(Number(expense.systemDistance)) &&
                Number(expense.systemDistance) > 0 ? (
                  <View style={styles.distanceItem}>
                    <Text style={[
                      styles.distanceValue,
                      styles.systemDistance,
                      expense.approvedOption === 1 && currentStatus === 'approved' && styles.approvedDistance
                    ]}>
                      {String(Number(expense.systemDistance).toFixed(2))}
                    </Text>
                    <Text style={styles.distanceLabel}>
                      System Calculated Distance (km)
                      {expense.approvedOption === 1 && currentStatus === 'approved' && ' ✓'}
                    </Text>
                    <Text style={styles.distanceNote}>
                      GPS-based distance
                      {expense.approvedOption === 1 && currentStatus === 'approved' && ' (Used for approval)'}
                    </Text>
                  </View>
                ) : null}

              {expense.manualDistance &&
                !isNaN(Number(expense.manualDistance)) &&
                Number(expense.manualDistance) > 0 ? (
                  <View style={styles.distanceItem}>
                    <Text style={[
                      styles.distanceValue,
                      expense.approvedOption === 2 && currentStatus === 'approved' && styles.approvedDistance
                    ]}>
                      {String(Number(expense.manualDistance).toFixed(2))}
                    </Text>
                    <Text style={styles.distanceLabel}>
                      Manual Distance (km)
                      {expense.approvedOption === 2 && currentStatus === 'approved' && ' ✓'}
                    </Text>
                    <Text style={styles.distanceNote}>
                      User-entered distance
                      {expense.approvedOption === 2 && currentStatus === 'approved' && ' (Used for approval)'}
                    </Text>
                  </View>
                ) : null}

              {expense.adminDistance &&
                !isNaN(Number(expense.adminDistance)) &&
                Number(expense.adminDistance) > 0 ? (
                  <View style={styles.distanceItem}>
                    <Text style={[
                      styles.distanceValue,
                      expense.approvedOption === 3 && currentStatus === 'approved' && styles.approvedDistance
                    ]}>
                      {String(Number(expense.adminDistance).toFixed(2))}
                    </Text>
                    <Text style={styles.distanceLabel}>
                      Admin Distance (km)
                      {expense.approvedOption === 3 && currentStatus === 'approved' && ' ✓'}
                    </Text>
                    <Text style={styles.distanceNote}>
                      Admin-approved distance
                      {expense.approvedOption === 3 && currentStatus === 'approved' && ' (Used for approval)'}
                    </Text>
                  </View>
                ) : null}

              {expense.distanceRate &&
                !isNaN(Number(expense.distanceRate)) &&
                Number(expense.distanceRate) > 0 ? (
                  <View style={styles.distanceItem}>
                    <Text style={styles.distanceValue}>
                      {String(formatCurrency(expense.distanceRate))}
                    </Text>
                    <Text style={styles.distanceLabel}>Rate per km</Text>
                  </View>
                ) : null}
            </View>

            {expense.gpsOffline === true ? (
              <View style={styles.gpsOfflineContainer}>
                <Ionicons name="warning-outline" size={16} color="#F56565" />
                <Text style={styles.gpsOfflineText}>
                  GPS was offline during this journey
                </Text>
              </View>
            ) : null}
          </View>
        )}

        {/* Amount Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Amount Information</Text>
          <View style={styles.amountGrid}>
            <View style={styles.amountItem}>
              <Text style={styles.amountLabel}>Submitted Amount:</Text>
              <Text style={styles.amountValue}>
                {String(formatCurrency(expense.amount || 0))}
              </Text>
            </View>

            {expense.approvedAmount !== null &&
              expense.approvedAmount !== undefined &&
              !isNaN(Number(expense.approvedAmount)) ? (
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Approved Amount:</Text>
                  <Text style={[styles.amountValue, styles.approvedAmount]}>
                    {String(formatCurrency(expense.approvedAmount))}
                  </Text>
                </View>
              ) : null}

            {expense.balanceDeducted &&
              !isNaN(Number(expense.balanceDeducted)) &&
              Number(expense.balanceDeducted) > 0 ? (
                <View style={styles.amountItem}>
                  <Text style={styles.amountLabel}>Balance Deducted:</Text>
                  <Text style={[styles.amountValue, styles.deductedAmount]}>
                    {String(formatCurrency(expense.balanceDeducted))}
                  </Text>
                </View>
              ) : null}
          </View>
        </View>

        {/* Admin Notes */}
        {expense.adminNotes ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Admin Notes</Text>
            <View style={styles.notesContainer}>
              <Text style={styles.notesText}>
                {String(toStringSafe(expense.adminNotes, 'No notes'))}
              </Text>
            </View>
          </View>
        ) : null}

        {/* Approval Information */}
        {(expense.approvedAt || currentStatus !== 'pending') ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Approval Information</Text>
            <View style={styles.approvalGrid}>
              <View style={styles.approvalItem}>
                <Text style={styles.approvalLabel}>Status:</Text>
                <Text
                  style={[
                    styles.approvalValue,
                    { color: statusColor },
                  ]}
                >
                  {String(currentStatus.charAt(0).toUpperCase() +
                    currentStatus.slice(1))}
                </Text>
              </View>

              {expense.approvedAt ? (
                <View style={styles.approvalItem}>
                  <Text style={styles.approvalLabel}>
                    {currentStatus === 'approved'
                      ? 'Approved On:'
                      : 'Rejected On:'}
                  </Text>
                  <Text style={styles.approvalValue}>
                    {String(formatDateTime(expense.approvedAt))}
                  </Text>
                </View>
              ) : null}

              {expense.approvedBy ? (
                <View style={styles.approvalItem}>
                  <Text style={styles.approvalLabel}>
                    {currentStatus === 'approved'
                      ? 'Approved By:'
                      : 'Rejected By:'}
                  </Text>
                  <Text style={styles.approvalValue}>
                    {String(typeof expense.approvedBy === 'object'
                      ? toStringSafe(expense.approvedBy.name, 'Unknown')
                      : toStringSafe(expense.approvedBy, 'Unknown'))}
                  </Text>
                </View>
              ) : null}

              {currentStatus === 'approved' && expense.approvedOption && isJourneyExpense ? (
                <View style={styles.approvalItem}>
                  <Text style={styles.approvalLabel}>Distance Option Used:</Text>
                  <Text style={styles.approvalValue}>
                    {expense.approvedOption === 1 && 'System Calculated Distance'}
                    {expense.approvedOption === 2 && 'User Entered Distance'}
                    {expense.approvedOption === 3 && 'Admin Override Distance'}
                  </Text>
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {/* Expense ID */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Additional Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Expense ID:</Text>
              <Text style={styles.infoValue}>
                {String(toStringSafe(expense._id, 'N/A'))}
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  header: {
    backgroundColor: '#4299E1',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    paddingTop: 50,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#FFFFFF',
    flex: 1,
    textAlign: 'center',
  },
  headerSpacer: {
    width: 40,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  editButton: {
    padding: 8,
    marginLeft: 8,
  },
  content: {
    padding: 16,
  },
  statusSection: {
    marginBottom: 16,
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 6,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 16,
  },
  typeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginLeft: 12,
  },
  routeSection: {
    paddingHorizontal: 8,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  locationDetails: {
    flex: 1,
    marginLeft: 12,
  },
  locationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  locationAddress: {
    fontSize: 16,
    color: '#2D3748',
  },
  arrowContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  detailsGrid: {
    gap: 12,
  },
  detailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    flex: 1,
  },
  detailValue: {
    fontSize: 14,
    color: '#2D3748',
    flex: 2,
    textAlign: 'right',
  },
  distanceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  distanceItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: 12,
    marginHorizontal: 4,
  },
  distanceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  systemDistance: {
    color: '#4299E1',
    fontWeight: '800',
  },
  approvedDistance: {
    color: '#48BB78',
    fontWeight: '900',
    textDecorationLine: 'underline',
  },
  distanceLabel: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
  },
  distanceNote: {
    fontSize: 10,
    color: '#A0AEC0',
    textAlign: 'center',
    fontStyle: 'italic',
    marginTop: 2,
  },
  gpsOfflineContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FED7D7',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  gpsOfflineText: {
    fontSize: 14,
    color: '#C53030',
    marginLeft: 8,
  },
  amountGrid: {
    gap: 12,
  },
  amountItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  amountValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
  },
  approvedAmount: {
    color: '#48BB78',
  },
  deductedAmount: {
    color: '#4299E1',
  },
  notesContainer: {
    backgroundColor: '#FFF5E6',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#ECC94B',
  },
  notesText: {
    fontSize: 14,
    color: '#744210',
    lineHeight: 20,
  },
  approvalGrid: {
    gap: 12,
  },
  approvalItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  approvalLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  approvalValue: {
    fontSize: 14,
    color: '#2D3748',
    fontWeight: '500',
  },
  infoGrid: {
    gap: 8,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  infoValue: {
    fontSize: 12,
    color: '#718096',
    fontFamily: 'monospace',
  },
});

export default ExpenseDetailScreen;
