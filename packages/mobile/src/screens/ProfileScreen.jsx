/**
 * Profile Screen Component
 * Allows users to view and update their profile information
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { authAPI } from '../services/api';
import * as SecureStore from 'expo-secure-store';

const ProfileScreen = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      bankName: '',
      accountHolderName: '',
    },
    upiId: '',
  });

  /**
   * Load user profile on component mount
   */
  useEffect(() => {
    loadProfile();
  }, []);

  /**
   * Load user profile from API
   */
  const loadProfile = async () => {
    try {
      setLoading(true);
      const response = await authAPI.getProfile();

      if (response.success && response.data.user) {
        const userData = response.data.user;
        setUser(userData);

        // Populate form with existing data
        setFormData({
          name: userData.name || '',
          bankDetails: {
            accountNumber: userData.bankDetails?.accountNumber || '',
            ifscCode: userData.bankDetails?.ifscCode || '',
            bankName: userData.bankDetails?.bankName || '',
            accountHolderName: userData.bankDetails?.accountHolderName || '',
          },
          upiId: userData.upiId || '',
        });
      }
    } catch (error) {
      console.error('Error loading profile:', error);
      Alert.alert('Error', 'Failed to load profile information');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      // Handle nested bankDetails fields
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [field]: value,
      }));
    }
  };

  /**
   * Validate form data
   */
  const validateForm = () => {
    if (!formData.name.trim()) {
      Alert.alert('Validation Error', 'Name is required');
      return false;
    }

    // Validate bank details if provided
    if (formData.bankDetails.accountNumber && !/^\d{9,18}$/.test(formData.bankDetails.accountNumber)) {
      Alert.alert('Validation Error', 'Account number must be 9-18 digits');
      return false;
    }

    if (formData.bankDetails.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(formData.bankDetails.ifscCode.toUpperCase())) {
      Alert.alert('Validation Error', 'Invalid IFSC code format');
      return false;
    }

    return true;
  };

  /**
   * Handle profile update
   */
  const handleUpdateProfile = async () => {
    if (!validateForm()) return;

    try {
      setUpdating(true);

      // Prepare update data
      const updateData = {
        name: formData.name.trim(),
        bankDetails: {
          accountNumber: formData.bankDetails.accountNumber.trim() || '',
          ifscCode: formData.bankDetails.ifscCode.trim().toUpperCase() || '',
          bankName: formData.bankDetails.bankName.trim() || '',
          accountHolderName: formData.bankDetails.accountHolderName.trim() || '',
        },
        upiId: formData.upiId.trim() || '',
      };

      const response = await authAPI.updateProfile(updateData);

      if (response.success) {
        // Update local user data
        const updatedUser = { ...user, ...updateData };
        setUser(updatedUser);

        // Update stored user data
        await SecureStore.setItemAsync('userData', JSON.stringify(updatedUser));

        Alert.alert('Success', 'Profile updated successfully');
      } else {
        Alert.alert('Error', response.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);

      // Show more specific error messages
      let errorMessage = 'Failed to update profile. Please try again.';

      if (error.response) {
        // Server responded with error status
        const status = error.response.status;
        const data = error.response.data;

        if (status === 400) {
          errorMessage = data.message || 'Invalid data provided';
        } else if (status === 401) {
          errorMessage = 'Session expired. Please login again.';
        } else if (status === 403) {
          errorMessage = 'You do not have permission to update this profile.';
        } else if (status === 404) {
          errorMessage = 'Profile not found.';
        } else if (status === 500) {
          errorMessage = 'Server error. Please try again later.';
        } else if (data && data.message) {
          errorMessage = data.message;
        }
      } else if (error.request) {
        // Network error
        errorMessage = 'Network error. Please check your connection.';
      }

      Alert.alert('Error', errorMessage);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#4299E1" />
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Profile</Text>
        <Text style={styles.subtitle}>Manage your account information</Text>
        <Text style={styles.brandingText}>Concur by SSHeavy - Case Construction Dealer</Text>
      </View>

      {/* Balance Card */}
      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Current Balance</Text>
        <Text style={styles.balanceAmount}>₹{user?.advanceBalance?.toFixed(2) || '0.00'}</Text>
      </View>

      {/* Profile Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Personal Information</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Full Name *</Text>
          <TextInput
            style={styles.input}
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            placeholder="Enter your full name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={[styles.input, styles.disabledInput]}
            value={user?.email || ''}
            editable={false}
            placeholder="Email address"
          />
          <Text style={styles.helperText}>Email cannot be changed</Text>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Employee ID</Text>
          <TextInput
            style={[styles.input, styles.disabledInput]}
            value={user?.employeeId || ''}
            editable={false}
            placeholder="Employee ID"
          />
          <Text style={styles.helperText}>Employee ID cannot be changed</Text>
        </View>
      </View>

      {/* Banking Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Banking Information</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Account Number</Text>
          <TextInput
            style={styles.input}
            value={formData.bankDetails.accountNumber}
            onChangeText={(value) => handleInputChange('bankDetails.accountNumber', value)}
            placeholder="Enter account number"
            keyboardType="numeric"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>IFSC Code</Text>
          <TextInput
            style={styles.input}
            value={formData.bankDetails.ifscCode}
            onChangeText={(value) => handleInputChange('bankDetails.ifscCode', value)}
            placeholder="Enter IFSC code"
            autoCapitalize="characters"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Bank Name</Text>
          <TextInput
            style={styles.input}
            value={formData.bankDetails.bankName}
            onChangeText={(value) => handleInputChange('bankDetails.bankName', value)}
            placeholder="Enter bank name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Account Holder Name</Text>
          <TextInput
            style={styles.input}
            value={formData.bankDetails.accountHolderName}
            onChangeText={(value) => handleInputChange('bankDetails.accountHolderName', value)}
            placeholder="Enter account holder name"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>UPI ID</Text>
          <TextInput
            style={styles.input}
            value={formData.upiId}
            onChangeText={(value) => handleInputChange('upiId', value)}
            placeholder="Enter UPI ID (e.g., username@upi)"
            autoCapitalize="none"
          />
        </View>
      </View>

      {/* Update Button */}
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.updateButton, updating && styles.disabledButton]}
          onPress={handleUpdateProfile}
          disabled={updating}
        >
          {updating ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.updateButtonText}>Update Profile</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7FAFC',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7FAFC',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#4A5568',
  },
  header: {
    padding: 20,
    backgroundColor: '#4299E1',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#E6FFFD',
  },
  brandingText: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginTop: 8,
    fontStyle: 'italic',
  },
  balanceCard: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  balanceLabel: {
    fontSize: 16,
    color: '#4A5568',
    marginBottom: 5,
  },
  balanceAmount: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4299E1',
  },
  section: {
    backgroundColor: '#FFFFFF',
    margin: 20,
    marginTop: 0,
    padding: 20,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2D3748',
    marginBottom: 15,
  },
  inputGroup: {
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 5,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  disabledInput: {
    backgroundColor: '#F7FAFC',
    color: '#A0AEC0',
  },
  helperText: {
    fontSize: 12,
    color: '#A0AEC0',
    marginTop: 3,
  },
  buttonContainer: {
    padding: 20,
    paddingTop: 0,
  },
  updateButton: {
    backgroundColor: '#4299E1',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#A0AEC0',
  },
  updateButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ProfileScreen;