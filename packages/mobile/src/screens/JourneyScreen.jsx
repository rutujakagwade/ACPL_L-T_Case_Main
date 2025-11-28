/**
 * Journey Screen Component
 * Handles journey tracking with GPS location
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  TextInput,
  Alert,
  ActivityIndicator,
  Modal,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { useLocation } from '../hooks/useLocation';
import GPSPrompt from '../components/GPSPrompt';
import { journeyAPI } from '../services/api';

/**
 * JourneyScreen Component
 */
const JourneyScreen = ({ navigation }) => {
  const {
    location,
    hasPermission,
    isGPSEnabled,
    loading: locationLoading,
    requestPermission,
    getCurrentLocation,
    reverseGeocode,
    calculateDistance,
  } = useLocation();

  const [activeJourney, setActiveJourney] = useState(null);
  const [activeJourneys, setActiveJourneys] = useState([]);
  const [startLocation, setStartLocation] = useState(null);
  const [startAddress, setStartAddress] = useState('');
  const [endLocation, setEndLocation] = useState(null);
  const [endAddress, setEndAddress] = useState('');
  const [manualDistance, setManualDistance] = useState('');
  const [systemDistance, setSystemDistance] = useState(0);
  const [journeyCompleted, setJourneyCompleted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [journeyName, setJourneyName] = useState('');
  const [showNameInput, setShowNameInput] = useState(false);

  // New fields for journey entry
  const [customerName, setCustomerName] = useState('');
  const [natureOfWork, setNatureOfWork] = useState('');
  const [typeOfVisit, setTypeOfVisit] = useState('');
  const [numberOfMachines, setNumberOfMachines] = useState('1');

  /**
   * Check for active journeys on mount
   */
  useEffect(() => {
    checkActiveJourneys();
  }, []);

  /**
   * Check for active journeys
   */
  const checkActiveJourneys = async () => {
    try {
      console.log('Checking for active journeys...');
      const response = await journeyAPI.getActiveJourneys();
      console.log('Active journeys response:', JSON.stringify(response.data, null, 2));

      // Handle normalized response structure from getActiveJourneys
      let journeys = [];
      if (response.data && response.data.journeys) {
        // Direct structure: { journeys: [...] }
        journeys = response.data.journeys;
      } else if (response.data && response.data.data && response.data.data.journeys) {
        // Nested structure: { data: { journeys: [...] } }
        journeys = response.data.data.journeys;
      }

      // Filter out journeys without names (legacy journeys) for now
      // TODO: Handle legacy journeys without names
      journeys = journeys.filter(journey => journey.name);

      console.log('Parsed journeys:', journeys.length);

      if (journeys.length > 0) {
        // If only one active journey, resume it automatically
        if (journeys.length === 1) {
          console.log('Resuming single journey');
          resumeJourney(journeys[0]);
        } else {
          // Show list of active journeys
          console.log('Showing journey list');
          setActiveJourneys(journeys);
        }
      } else {
        console.log('No active journeys found');
        setActiveJourney(null);
        setActiveJourneys([]);
      }
    } catch (error) {
      console.error('Error checking active journeys:', error);
      setActiveJourney(null);
      setActiveJourneys([]);
    }
  };

  /**
   * Resume a specific journey
   */
  const resumeJourney = (journey) => {
    setActiveJourney(journey);
    setActiveJourneys([]);

    // Safely access coordinates
    if (journey.startCoordinates && journey.startCoordinates.latitude && journey.startCoordinates.longitude) {
      setStartLocation({
        latitude: journey.startCoordinates.latitude,
        longitude: journey.startCoordinates.longitude,
      });
    } else {
      console.warn('Invalid start coordinates in journey');
      setStartLocation(null);
    }

    setStartAddress(journey.startAddress || 'Address not available');
  };

  /**
   * Handle start journey - first show name input
   */
  const handleStartJourney = () => {
    setShowNameInput(true);
  };

  /**
   * Confirm start journey with name
   */
  const confirmStartJourney = async () => {
    console.log('confirmStartJourney called with form state:', {
      journeyName,
      customerName,
      natureOfWork,
      typeOfVisit,
      numberOfMachines
    });

    if (!journeyName.trim()) {
      Alert.alert('Error', 'Please enter a journey name');
      return;
    }

    // Validate type of visit and number of machines
    if (typeOfVisit === 'machine_visit' && (!numberOfMachines || parseInt(numberOfMachines) < 1)) {
      Alert.alert('Error', 'Please enter number of machines for machine visit');
      return;
    }

    try {
      setLoading(true);
      // Don't close modal yet - wait for successful API response
      // setShowNameInput(false);

      // Request permission if not granted
      if (!hasPermission) {
        const granted = await requestPermission();
        if (!granted) {
          setLoading(false);
          setShowNameInput(true); // Re-open modal on error
          return;
        }
      }

      // Check GPS status
      if (!isGPSEnabled) {
        Alert.alert('GPS Disabled', 'Please enable GPS to start journey tracking');
        setLoading(false);
        return;
      }

      // Get current location
      const currentLocation = await getCurrentLocation();
      if (!currentLocation) {
        Alert.alert('Error', 'Failed to get current location');
        setLoading(false);
        return;
      }

      // Get address
      const address = await reverseGeocode(currentLocation.latitude, currentLocation.longitude);

      // Debug: Log form data before sending
      console.log('Journey form data:', {
        journeyName,
        customerName,
        natureOfWork,
        typeOfVisit,
        numberOfMachines
      });

      // Create journey via API with new fields
      const journeyData = {
        name: journeyName.trim(),
        startCoordinates: {
          latitude: currentLocation.latitude,
          longitude: currentLocation.longitude,
        },
        startAddress: address,
        gpsOffline: false,
      };

      // Only include optional fields if they have values
      if (customerName && customerName.trim()) {
        journeyData.customerName = customerName.trim();
      }
      if (natureOfWork && natureOfWork.trim()) {
        journeyData.natureOfWork = natureOfWork.trim();
      }
      if (typeOfVisit && typeOfVisit.trim()) {
        journeyData.typeOfVisit = typeOfVisit.trim();
        if (typeOfVisit === 'machine_visit') {
          journeyData.numberOfMachines = parseInt(numberOfMachines) || 1;
        }
      }

      console.log('Journey data being sent to API:', journeyData);

      const response = await journeyAPI.startJourney(journeyData);

      console.log('Start journey response:', JSON.stringify(response.data, null, 2));

      // Handle response structure safely
      const journey = response.data?.data?.journey || response.data?.journey;
      if (!journey) {
        console.error('Invalid journey response structure:', response.data);
        throw new Error('Invalid response format from server');
      }

      setActiveJourney(journey);
      setStartLocation(currentLocation);
      setStartAddress(address);

      // Close modal and reset form after successful journey creation
      setShowNameInput(false);
      setJourneyName('');
      setCustomerName('');
      setNatureOfWork('');
      setTypeOfVisit('');
      setNumberOfMachines('1');

      Alert.alert('Success', 'Journey started successfully');
    } catch (error) {
      console.error('Error starting journey:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to start journey');
      setShowNameInput(true); // Re-open modal on error
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle end journey
   */
  const handleEndJourney = async () => {
    try {
      setLoading(true);

      // Get current location
      const currentLocation = await getCurrentLocation();
      if (!currentLocation) {
        Alert.alert('Error', 'Failed to get current location');
        setLoading(false);
        return;
      }

      // Get address
      const address = await reverseGeocode(currentLocation.latitude, currentLocation.longitude);

      // Calculate distance
      const distance = calculateDistance(startLocation, currentLocation);

      setEndLocation(currentLocation);
      setEndAddress(address);
      setSystemDistance(distance);
      setJourneyCompleted(true);
    } catch (error) {
      console.error('Error ending journey:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to end journey');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle submit journey expense
   */
  const handleSubmitJourney = async () => {
    try {
      setLoading(true);

      // Validate journey data
      if (!activeJourney || !activeJourney._id) {
        Alert.alert('Error', 'Invalid journey data. Please restart the journey.');
        setLoading(false);
        return;
      }

      const journeyId = String(activeJourney._id).trim();
      if (!journeyId || journeyId.length !== 24) {
        Alert.alert('Error', 'Invalid journey ID format. Please restart the journey.');
        setLoading(false);
        return;
      }

      if (!endLocation) {
        Alert.alert('Error', 'End location not captured. Please try ending the journey again.');
        return;
      }

      // End journey via API
      const response = await journeyAPI.endJourney(journeyId, {
        endCoordinates: {
          latitude: endLocation.latitude,
          longitude: endLocation.longitude,
        },
        endAddress: endAddress,
        systemDistance: systemDistance,
        manualDistance: parseFloat(manualDistance) || systemDistance,
      });

      Alert.alert('Success', 'Journey submitted successfully', [
        {
          text: 'OK',
          onPress: () => {
            // Reset state
            setActiveJourney(null);
            setStartLocation(null);
            setStartAddress('');
            setEndLocation(null);
            setEndAddress('');
            setManualDistance('');
            setSystemDistance(0);
            setJourneyCompleted(false);
          },
        },
      ]);
    } catch (error) {
      console.error('Error submitting journey:', error);
      Alert.alert('Error', error.response?.data?.message || 'Failed to submit journey');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle cancel journey
   */
  const handleCancelJourney = async () => {
    Alert.alert(
      'Cancel Journey',
      'Are you sure you want to cancel this journey? This action cannot be undone.',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              setLoading(true);

              if (!activeJourney || !activeJourney._id) {
                Alert.alert('Error', 'Invalid journey data.');
                return;
              }

              const journeyId = String(activeJourney._id).trim();
              if (!journeyId || journeyId.length !== 24) {
                Alert.alert('Error', 'Invalid journey ID format.');
                return;
              }

              await journeyAPI.cancelJourney(journeyId, {
                reason: 'Cancelled by user'
              });

              Alert.alert('Success', 'Journey cancelled successfully', [
                {
                  text: 'OK',
                  onPress: () => {
                    // Reset state
                    setActiveJourney(null);
                    setStartLocation(null);
                    setStartAddress('');
                  },
                },
              ]);
            } catch (error) {
              console.error('Error cancelling journey:', error);
              Alert.alert('Error', error.response?.data?.message || 'Failed to cancel journey');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Journey Tracking</Text>

        {/* GPS Prompt */}
        <GPSPrompt
          isGPSEnabled={isGPSEnabled}
          hasPermission={hasPermission}
          onRequestPermission={requestPermission}
        />

        {/* Journey Name Input Modal */}
        {showNameInput && (
          <Modal
            visible={showNameInput}
            transparent={true}
            animationType="slide"
            onRequestClose={() => setShowNameInput(false)}
          >
            <View style={styles.modalOverlay}>
              <ScrollView style={styles.modalScrollView}>
                <View style={styles.modalContent}>
                  <Text style={styles.modalTitle}>Start New Journey</Text>
                  <Text style={styles.modalText}>
                    Fill in the journey details below
                  </Text>

                  {/* Journey Name */}
                  <Text style={styles.inputLabel}>Journey Name *</Text>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="e.g., Office Visit, Client Meeting"
                    value={journeyName}
                    onChangeText={setJourneyName}
                    maxLength={100}
                  />

                  {/* Customer Name */}
                  <Text style={styles.inputLabel}>Customer Name</Text>
                  <TextInput
                    style={styles.nameInput}
                    placeholder="Enter customer name"
                    value={customerName}
                    onChangeText={setCustomerName}
                    maxLength={100}
                  />

                  {/* Nature of Work */}
                  <Text style={styles.inputLabel}>Nature of Work</Text>
                  <TextInput
                    style={[styles.nameInput, styles.multilineInput]}
                    placeholder="Describe the nature of work"
                    value={natureOfWork}
                    onChangeText={setNatureOfWork}
                    maxLength={500}
                    multiline
                    numberOfLines={3}
                  />

                  {/* Type of Visit */}
                  <Text style={styles.inputLabel}>Type of Visit</Text>
                  <View style={styles.pickerContainer}>
                    <Picker
                      selectedValue={typeOfVisit}
                      onValueChange={(itemValue) => setTypeOfVisit(itemValue)}
                      style={styles.picker}
                    >
                      <Picker.Item label="Select type of visit" value="" />
                      <Picker.Item label="Sales Call" value="sales_call" />
                      <Picker.Item label="Service Call" value="service_call" />
                      <Picker.Item label="Inspection" value="inspection" />
                      <Picker.Item label="Group Visit" value="group_visit" />
                      <Picker.Item label="Machine Visit" value="machine_visit" />
                    </Picker>
                  </View>

                  {/* Number of Machines (conditional) */}
                  {typeOfVisit === 'machine_visit' && (
                    <>
                      <Text style={styles.inputLabel}>Number of Machines *</Text>
                      <View style={styles.pickerContainer}>
                        <Picker
                          selectedValue={numberOfMachines}
                          onValueChange={(itemValue) => setNumberOfMachines(itemValue)}
                          style={styles.picker}
                        >
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(num => (
                            <Picker.Item key={num} label={`${num} Machine${num > 1 ? 's' : ''}`} value={num.toString()} />
                          ))}
                        </Picker>
                      </View>
                    </>
                  )}

                  <View style={styles.modalButtons}>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.cancelButton]}
                      onPress={() => {
                        setShowNameInput(false);
                        setJourneyName('');
                        setCustomerName('');
                        setNatureOfWork('');
                        setTypeOfVisit('');
                        setNumberOfMachines('1');
                      }}
                    >
                      <Text style={styles.cancelButtonText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.modalButton, styles.confirmButton]}
                      onPress={confirmStartJourney}
                      disabled={loading}
                    >
                      {loading ? (
                        <ActivityIndicator color="#FFFFFF" />
                      ) : (
                        <Text style={styles.buttonText}>Start Journey</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </View>
              </ScrollView>
            </View>
          </Modal>
        )}

        {/* Active Journeys List */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Active Journeys</Text>
          {activeJourneys.length > 0 ? (
            <>
              <Text style={styles.cardText}>
                Select a journey to continue where you left off
              </Text>

              {activeJourneys.map((journey) => (
                <TouchableOpacity
                  key={journey._id}
                  style={styles.journeyItem}
                  onPress={() => resumeJourney(journey)}
                >
                  <View style={styles.journeyItemContent}>
                    <Text style={styles.journeyItemTitle}>
                      Journey from {journey.startAddress || 'Unknown location'}
                    </Text>
                    <Text style={styles.journeyItemDate}>
                      Started: {new Date(journey.startTimestamp).toLocaleString()}
                    </Text>
                  </View>
                  <Text style={styles.journeyItemArrow}>→</Text>
                </TouchableOpacity>
              ))}
            </>
          ) : (
            <Text style={styles.cardText}>
              No active journeys found. Start a new journey below.
            </Text>
          )}
        </View>

        {/* Journey Status Card */}
        {!activeJourney && activeJourneys.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>No Active Journey</Text>
            <Text style={styles.cardText}>
              Start a new journey to track your travel distance
            </Text>
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={handleStartJourney}
              disabled={loading || locationLoading || !hasPermission || !isGPSEnabled}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Start Journey</Text>
              )}
            </TouchableOpacity>
          </View>
        ) : !journeyCompleted ? (
          <View style={styles.card}>
            <View style={styles.statusBadge}>
              <View style={styles.statusDot} />
              <Text style={styles.statusText}>Journey in Progress</Text>
            </View>

            {/* Start Location */}
            <View style={styles.locationSection}>
              <Text style={styles.locationLabel}>📍 Start Location</Text>
              <Text style={styles.locationAddress}>{startAddress}</Text>
              <Text style={styles.locationCoords}>
                {startLocation?.latitude.toFixed(6)}, {startLocation?.longitude.toFixed(6)}
              </Text>
            </View>

            {/* Action Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton]}
                onPress={handleCancelJourney}
                disabled={loading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.endButton]}
                onPress={handleEndJourney}
                disabled={loading || locationLoading}
              >
                {loading ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>End Journey</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.card}>
            <View style={styles.statusBadge}>
              <View style={[styles.statusDot, styles.completedDot]} />
              <Text style={styles.statusText}>Journey Completed</Text>
            </View>

            {/* Start Location */}
            <View style={styles.locationSection}>
              <Text style={styles.locationLabel}>📍 Start Location</Text>
              <Text style={styles.locationAddress}>{startAddress}</Text>
              <Text style={styles.locationCoords}>
                {startLocation?.latitude.toFixed(6)}, {startLocation?.longitude.toFixed(6)}
              </Text>
            </View>

            {/* End Location */}
            <View style={styles.locationSection}>
              <Text style={styles.locationLabel}>🏁 End Location</Text>
              <Text style={styles.locationAddress}>{endAddress}</Text>
              <Text style={styles.locationCoords}>
                {endLocation?.latitude.toFixed(6)}, {endLocation?.longitude.toFixed(6)}
              </Text>
            </View>

            {/* Distance Results */}
            <View style={styles.resultsSection}>
              <Text style={styles.resultsTitle}>Distance Calculated: {systemDistance.toFixed(2)} km</Text>
              <Text style={styles.resultsAmount}>Estimated Cost: ₹{(systemDistance * 8).toFixed(2)}</Text>
            </View>

            {/* Manual Distance Input */}
            <View style={styles.inputSection}>
              <Text style={styles.inputLabel}>Manual Distance (km) - Optional</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter distance manually"
                keyboardType="decimal-pad"
                value={manualDistance}
                onChangeText={setManualDistance}
              />
              <Text style={styles.inputHint}>
                Leave blank to use GPS calculated distance
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.button, styles.startButton]}
              onPress={handleSubmitJourney}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Submit Journey</Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* GPS Status Indicator */}
        {hasPermission && (
          <View style={styles.statusCard}>
            <Text style={styles.statusCardTitle}>GPS Status</Text>
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Location Services:</Text>
              <Text style={[styles.statusValue, isGPSEnabled ? styles.statusEnabled : styles.statusDisabled]}>
                {isGPSEnabled ? '✓ Enabled' : '✗ Disabled'}
              </Text>
            </View>
            {location && (
              <>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Latitude:</Text>
                  <Text style={styles.statusValue}>{location.latitude.toFixed(6)}</Text>
                </View>
                <View style={styles.statusRow}>
                  <Text style={styles.statusLabel}>Longitude:</Text>
                  <Text style={styles.statusValue}>{location.longitude.toFixed(6)}</Text>
                </View>
              </>
            )}
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>How to Track Journey</Text>
          <Text style={styles.instructionText}>1. Ensure GPS is enabled on your device</Text>
          <Text style={styles.instructionText}>2. Grant location permission to the app</Text>
          <Text style={styles.instructionText}>3. Tap "Start Journey" at your starting point</Text>
          <Text style={styles.instructionText}>4. Travel to your destination</Text>
          <Text style={styles.instructionText}>5. Tap "End Journey" when you arrive</Text>
          <Text style={styles.instructionText}>6. Review distance and optionally enter manual distance</Text>
          <Text style={styles.instructionText}>7. Tap "Submit Journey" to create expense</Text>
          <Text style={styles.instructionText}>8. Resume active journeys from the list if needed</Text>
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
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 16,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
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
    marginBottom: 8,
  },
  cardText: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 16,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C6F6D5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    marginBottom: 16,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#38A169',
    marginRight: 6,
  },
  completedDot: {
    backgroundColor: '#3182CE',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#22543D',
  },
  locationSection: {
    marginBottom: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 6,
  },
  locationAddress: {
    fontSize: 14,
    color: '#2D3748',
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: '#A0AEC0',
  },
  inputSection: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#2D3748',
    backgroundColor: '#FFFFFF',
  },
  inputHint: {
    fontSize: 12,
    color: '#A0AEC0',
    marginTop: 4,
  },
  resultsSection: {
    backgroundColor: '#F0FFF4',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#9AE6B4',
  },
  resultsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#22543D',
    marginBottom: 4,
  },
  resultsAmount: {
    fontSize: 14,
    color: '#38A169',
    fontWeight: '500',
  },
  button: {
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    flex: 1,
  },
  startButton: {
    backgroundColor: '#48BB78',
  },
  endButton: {
    backgroundColor: '#F56565',
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E53E3E',
    marginRight: 8,
  },
  cancelButtonText: {
    color: '#E53E3E',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  journeyItem: {
    backgroundColor: '#F7FAFC',
    borderRadius: 8,
    padding: 16,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    flexDirection: 'row',
    alignItems: 'center',
  },
  journeyItemContent: {
    flex: 1,
  },
  journeyItemTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 4,
  },
  journeyItemDate: {
    fontSize: 12,
    color: '#718096',
  },
  journeyItemArrow: {
    fontSize: 18,
    color: '#4A5568',
    fontWeight: '600',
  },
  statusCard: {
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
  statusCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 12,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
  },
  statusLabel: {
    fontSize: 14,
    color: '#718096',
  },
  statusValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#2D3748',
  },
  statusEnabled: {
    color: '#38A169',
  },
  statusDisabled: {
    color: '#E53E3E',
  },
  instructionsCard: {
    backgroundColor: '#EBF8FF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#90CDF4',
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C5282',
    marginBottom: 12,
  },
  instructionText: {
    fontSize: 14,
    color: '#2C5282',
    marginBottom: 6,
    lineHeight: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalScrollView: {
    flex: 1,
    width: '100%',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 20,
    margin: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A202C',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalText: {
    fontSize: 14,
    color: '#718096',
    marginBottom: 20,
    textAlign: 'center',
    lineHeight: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 8,
    marginTop: 12,
  },
  nameInput: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#2D3748',
    backgroundColor: '#FFFFFF',
    marginBottom: 12,
  },
  multilineInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
  },
  picker: {
    height: 50,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  confirmButton: {
    backgroundColor: '#48BB78',
    marginLeft: 8,
  },
});

export default JourneyScreen;

