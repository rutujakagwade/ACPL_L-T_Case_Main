/**
 * GPS Prompt Component
 * Displays GPS status and prompts user to enable GPS if disabled
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Linking } from 'react-native';

/**
 * GPSPrompt Component
 * @param {Object} props - Component props
 * @param {boolean} props.isGPSEnabled - GPS enabled status
 * @param {boolean} props.hasPermission - Location permission status
 * @param {Function} props.onRequestPermission - Callback to request permission
 */
const GPSPrompt = ({ isGPSEnabled, hasPermission, onRequestPermission }) => {
  /**
   * Open device settings
   */
  const openSettings = () => {
    Linking.openSettings();
  };

  // If GPS is enabled and permission granted, don't show anything
  if (isGPSEnabled && hasPermission) {
    return null;
  }

  return (
    <View style={styles.container}>
      {!hasPermission && (
        <View style={styles.promptCard}>
          <Text style={styles.icon}>📍</Text>
          <Text style={styles.title}>Location Permission Required</Text>
          <Text style={styles.message}>
            FieldX needs access to your location to track journeys and calculate distances.
          </Text>
          <TouchableOpacity style={styles.button} onPress={onRequestPermission}>
            <Text style={styles.buttonText}>Grant Permission</Text>
          </TouchableOpacity>
        </View>
      )}

      {hasPermission && !isGPSEnabled && (
        <View style={[styles.promptCard, styles.warningCard]}>
          <Text style={styles.icon}>⚠️</Text>
          <Text style={styles.title}>GPS Turned Off</Text>
          <Text style={styles.message}>
            Please enable GPS/Location Services on your device to track journeys accurately.
          </Text>
          <TouchableOpacity style={[styles.button, styles.warningButton]} onPress={openSettings}>
            <Text style={styles.buttonText}>Open Settings</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
  },
  promptCard: {
    backgroundColor: '#EBF8FF',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#90CDF4',
  },
  warningCard: {
    backgroundColor: '#FFFAF0',
    borderColor: '#FBD38D',
  },
  icon: {
    fontSize: 48,
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2D3748',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 14,
    color: '#4A5568',
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 20,
  },
  button: {
    backgroundColor: '#4299E1',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    minWidth: 150,
  },
  warningButton: {
    backgroundColor: '#ED8936',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default GPSPrompt;

