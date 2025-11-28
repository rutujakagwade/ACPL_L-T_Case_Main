/**
 * useLocation Hook
 * Custom hook for GPS location tracking and permission handling
 */

import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Alert } from 'react-native';

/**
 * Custom hook for location tracking
 * @returns {Object} Location state and methods
 */
export const useLocation = () => {
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState(null);
  const [hasPermission, setHasPermission] = useState(false);
  const [isGPSEnabled, setIsGPSEnabled] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Request location permission
   * @returns {Promise<boolean>} Permission granted status
   */
  const requestPermission = async () => {
    try {
      setLoading(true);
      setError(null);

      const { status } = await Location.requestForegroundPermissionsAsync();
      
      if (status !== 'granted') {
        setHasPermission(false);
        Alert.alert(
          'Permission Required',
          'GPS access is needed to track journeys. Please enable location permissions in your device settings.',
          [{ text: 'OK' }]
        );
        return false;
      }

      setHasPermission(true);
      
      // Check if GPS is enabled
      const providerStatus = await Location.getProviderStatusAsync();
      setIsGPSEnabled(providerStatus.locationServicesEnabled);
      
      if (!providerStatus.locationServicesEnabled) {
        Alert.alert(
          'GPS Disabled',
          'Please enable GPS/Location Services on your device to track journeys.',
          [{ text: 'OK' }]
        );
        return false;
      }

      return true;
    } catch (err) {
      console.error('Error requesting location permission:', err);
      setError(err.message);
      Alert.alert('Error', 'Failed to request location permission');
      return false;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Get current location
   * @returns {Promise<Object>} Location object with latitude and longitude
   */
  const getCurrentLocation = async () => {
    try {
      setLoading(true);
      setError(null);

      // Check permission first
      const { status } = await Location.getForegroundPermissionsAsync();
      if (status !== 'granted') {
        const granted = await requestPermission();
        if (!granted) {
          return null;
        }
      }

      // Create timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Location request timed out')), 60000); // 60 second timeout
      });

      // Try high accuracy first, then fallback to balanced accuracy
      let currentLocation;
      try {
        currentLocation = await Promise.race([
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.High,
          }),
          timeoutPromise
        ]);
      } catch (error) {
        console.log('High accuracy location request failed, trying balanced accuracy...', error.message);
        // Fallback to balanced accuracy if high accuracy times out
        currentLocation = await Promise.race([
          Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }),
          timeoutPromise
        ]);
        console.log('Successfully got location using balanced accuracy');
      }

      const locationData = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        timestamp: currentLocation.timestamp,
      };

      setLocation(locationData);
      return locationData;
    } catch (err) {
      console.error('Error getting current location:', err);
      setError(err.message);

      // Provide more user-friendly error messages
      let errorMessage = 'Failed to get current location';
      if (err.message.includes('timed out')) {
        errorMessage = 'Location request timed out. Please ensure you have a clear view of the sky and try again.';
      } else if (err.message.includes('permission')) {
        errorMessage = 'Location permission denied. Please enable location permissions in settings.';
      } else if (err.message.includes('GPS') || err.message.includes('location')) {
        errorMessage = 'GPS is disabled. Please enable location services and try again.';
      }

      Alert.alert('Location Error', errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reverse geocode location to get address
   * @param {number} latitude - Latitude
   * @param {number} longitude - Longitude
   * @returns {Promise<string>} Formatted address
   */
  const reverseGeocode = async (latitude, longitude) => {
    try {
      setLoading(true);
      setError(null);

      // Create timeout promise
      const timeoutPromise = new Promise((_, reject) => {
        setTimeout(() => reject(new Error('Reverse geocoding timed out')), 30000); // 30 second timeout
      });

      // Reverse geocode with timeout
      const results = await Promise.race([
        Location.reverseGeocodeAsync({
          latitude,
          longitude,
        }),
        timeoutPromise
      ]);

      if (results && results.length > 0) {
        const result = results[0];
        const formattedAddress = [
          result.name,
          result.street,
          result.city,
          result.region,
          result.postalCode,
          result.country,
        ]
          .filter(Boolean)
          .join(', ');

        setAddress(formattedAddress);
        return formattedAddress;
      }

      return 'Address not found';
    } catch (err) {
      console.error('Error reverse geocoding:', err);
      setError(err.message);
      return 'Address not available';
    } finally {
      setLoading(false);
    }
  };

  /**
   * Calculate distance between two coordinates (Haversine formula)
   * @param {Object} start - Start location {latitude, longitude}
   * @param {Object} end - End location {latitude, longitude}
   * @returns {number} Distance in kilometers
   */
  const calculateDistance = (start, end) => {
    const R = 6371; // Earth's radius in km
    const dLat = toRad(end.latitude - start.latitude);
    const dLon = toRad(end.longitude - start.longitude);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(start.latitude)) *
        Math.cos(toRad(end.latitude)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;
    
    return parseFloat(distance.toFixed(2));
  };

  /**
   * Convert degrees to radians
   */
  const toRad = (degrees) => {
    return degrees * (Math.PI / 180);
  };

  return {
    location,
    address,
    hasPermission,
    isGPSEnabled,
    loading,
    error,
    requestPermission,
    getCurrentLocation,
    reverseGeocode,
    calculateDistance,
  };
};

export default useLocation;

