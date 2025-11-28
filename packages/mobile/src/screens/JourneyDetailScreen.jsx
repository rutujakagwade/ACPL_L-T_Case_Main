/**
 * Journey Detail Screen Component
 * Shows detailed information about a specific journey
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

/**
 * JourneyDetailScreen Component
 */
const JourneyDetailScreen = ({ route, navigation }) => {
  const { journey } = route.params;

  /**
   * Get status color for journey
   */
  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#48BB78'; // Green
      case 'completed':
        return '#4299E1'; // Blue
      case 'cancelled':
        return '#F56565'; // Red
      default:
        return '#A0AEC0'; // Gray
    }
  };

  /**
   * Format date and time
   */
  const formatDateTime = (timestamp) => {
    return new Date(timestamp).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  };

  /**
   * Format coordinates
   */
  const formatCoordinates = (coords) => {
    if (!coords || !coords.latitude || !coords.longitude) return 'N/A';
    return `${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Journey Details</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        {/* Status Badge */}
        <View style={styles.statusSection}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(journey.status) + '20' }]}>
            <Ionicons
              name={
                journey.status === 'active' ? 'play-circle' :
                journey.status === 'completed' ? 'checkmark-circle' :
                journey.status === 'cancelled' ? 'close-circle' : 'help-circle'
              }
              size={20}
              color={getStatusColor(journey.status)}
            />
            <Text style={[styles.statusText, { color: getStatusColor(journey.status) }]}>
              {journey.status.charAt(0).toUpperCase() + journey.status.slice(1)}
            </Text>
          </View>
        </View>

        {/* Journey Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Journey Information</Text>
          <View style={styles.infoGrid}>
            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Customer Name:</Text>
              <Text style={styles.infoValue}>
                {journey.customerName || journey.name || 'Not specified'}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Nature of Work:</Text>
              <Text style={styles.infoValue}>
                {journey.natureOfWork || 'Not specified'}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Type of Visit:</Text>
              <Text style={styles.infoValue}>
                {journey.typeOfVisit
                  ? journey.typeOfVisit.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) +
                    (journey.numberOfMachines && journey.typeOfVisit === 'machine_visit'
                      ? ` (${journey.numberOfMachines} machines)`
                      : '')
                  : 'Not specified'}
              </Text>
            </View>

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Site Location:</Text>
              <Text style={styles.infoValue}>
                {journey.siteLocation || journey.endAddress || 'Not specified'}
              </Text>
            </View>
          </View>
        </View>

        {/* Journey Route */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Journey Route</Text>
          <View style={styles.routeSection}>
            <View style={styles.locationContainer}>
              <Ionicons name="location" size={20} color="#48BB78" />
              <View style={styles.locationDetails}>
                <Text style={styles.locationLabel}>Start Location</Text>
                <Text style={styles.locationAddress}>
                  {journey.startAddress || 'Address not available'}
                </Text>
                <Text style={styles.coordinates}>
                  {formatCoordinates(journey.startCoordinates)}
                </Text>
              </View>
            </View>

            <View style={styles.arrowContainer}>
              <Ionicons name="arrow-down" size={20} color="#CBD5E0" />
            </View>

            <View style={styles.locationContainer}>
              <Ionicons name="location" size={20} color="#F56565" />
              <View style={styles.locationDetails}>
                <Text style={styles.locationLabel}>End Location</Text>
                <Text style={styles.locationAddress}>
                  {journey.endAddress || journey.siteLocation || 'Address not available'}
                </Text>
                {journey.endCoordinates && (
                  <Text style={styles.coordinates}>
                    {formatCoordinates(journey.endCoordinates)}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Journey Stats */}
        {journey.status === 'completed' && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Journey Statistics</Text>
            <View style={styles.statsGrid}>
              {journey.expenseId?.systemDistance !== undefined && journey.expenseId?.systemDistance !== null && (
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {journey.expenseId.systemDistance.toFixed(2)}
                  </Text>
                  <Text style={styles.statLabel}>System Distance (km)</Text>
                </View>
              )}
              {journey.expenseId?.manualDistance && journey.expenseId?.manualDistance > 0 && (
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {journey.expenseId.manualDistance.toFixed(2)}
                  </Text>
                  <Text style={styles.statLabel}>Manual Distance (km)</Text>
                </View>
              )}
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  {journey.calculatedDistance ? journey.calculatedDistance.toFixed(2) : '0.00'}
                </Text>
                <Text style={styles.statLabel}>Final Distance (km)</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>
                  ₹{journey.calculatedDistance ? (journey.calculatedDistance * 8).toFixed(2) : '0.00'}
                </Text>
                <Text style={styles.statLabel}>Journey Cost</Text>
              </View>
            </View>
          </View>
        )}

        {/* Timing Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Timing Information</Text>
          <View style={styles.timingGrid}>
            <View style={styles.timingItem}>
              <Ionicons name="play" size={16} color="#48BB78" />
              <View style={styles.timingDetails}>
                <Text style={styles.timingLabel}>Started</Text>
                <Text style={styles.timingValue}>
                  {formatDateTime(journey.startTimestamp)}
                </Text>
              </View>
            </View>

            {journey.endTimestamp && (
              <View style={styles.timingItem}>
                <Ionicons name="stop" size={16} color="#F56565" />
                <View style={styles.timingDetails}>
                  <Text style={styles.timingLabel}>Ended</Text>
                  <Text style={styles.timingValue}>
                    {formatDateTime(journey.endTimestamp)}
                  </Text>
                </View>
              </View>
            )}

            {journey.status === 'completed' && journey.startTimestamp && journey.endTimestamp && (
              <View style={styles.timingItem}>
                <Ionicons name="time" size={16} color="#4299E1" />
                <View style={styles.timingDetails}>
                  <Text style={styles.timingLabel}>Duration</Text>
                  <Text style={styles.timingValue}>
                    {Math.floor((new Date(journey.endTimestamp) - new Date(journey.startTimestamp)) / (1000 * 60))} minutes
                  </Text>
                </View>
              </View>
            )}
          </View>
        </View>

        {/* Additional Information */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Additional Information</Text>
          <View style={styles.infoGrid}>
            {journey.gpsOffline && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>GPS Status:</Text>
                <Text style={styles.infoValue}>Offline ({journey.gpsOfflineReason || 'Unknown reason'})</Text>
              </View>
            )}

            {journey.notes && (
              <View style={styles.infoItem}>
                <Text style={styles.infoLabel}>Notes:</Text>
                <Text style={styles.infoValue}>{journey.notes}</Text>
              </View>
            )}

            <View style={styles.infoItem}>
              <Text style={styles.infoLabel}>Journey ID:</Text>
              <Text style={styles.infoValue}>{journey._id}</Text>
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
    paddingTop: 50, // Account for status bar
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
    width: 40, // Same width as back button for centering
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
    marginBottom: 4,
  },
  coordinates: {
    fontSize: 12,
    color: '#A0AEC0',
    fontFamily: 'monospace',
  },
  arrowContainer: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    paddingVertical: 12,
    marginHorizontal: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#718096',
    textAlign: 'center',
  },
  timingGrid: {
    gap: 12,
  },
  timingItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timingDetails: {
    flex: 1,
    marginLeft: 12,
  },
  timingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#718096',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  timingValue: {
    fontSize: 14,
    color: '#2D3748',
  },
  infoGrid: {
    gap: 12,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    flex: 1,
  },
  infoValue: {
    fontSize: 14,
    color: '#2D3748',
    flex: 2,
    textAlign: 'right',
  },
});

export default JourneyDetailScreen;