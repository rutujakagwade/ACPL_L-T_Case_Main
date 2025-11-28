/**
 * Expense Screen Component
 * Handles non-journey expense creation with file uploads
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import NetInfo from '@react-native-community/netinfo';
import FileUploader from '../components/FileUploader';
import { expenseAPI, uploadAPI, journeyAPI } from '../services/api';
import { addToQueue, checkAndProcessQueue } from '../utils/offlineQueue';

/**
 * ExpenseScreen Component
 */
const ExpenseScreen = ({ navigation }) => {
  const [expenseCategory, setExpenseCategory] = useState('general'); // 'general' or 'journey'
  const [category, setCategory] = useState('food'); // expense type
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [journeys, setJourneys] = useState([]);
  const [selectedJourneyId, setSelectedJourneyId] = useState('');
  const [expenseType, setExpenseType] = useState('other'); // Legacy: 'other' or 'journey'

  /**
   * Monitor network status and fetch journeys
   */
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected);
    });

    // Check and process queue on mount
    checkAndProcessQueue();

    // Fetch completed journeys for selection
    fetchJourneys();

    return () => unsubscribe();
  }, []);

  /**
   * Fetch completed journeys for expense attachment
   */
  const fetchJourneys = async () => {
    try {
      console.log('Fetching completed journeys...');
      console.log('API Base URL:', 'http://72.61.227.176:5000/api');

      const response = await journeyAPI.getJourneys({
        status: 'completed',
        limit: 50
      });

      console.log('Journeys API response status:', response.status);
      console.log('Journeys API response data:', JSON.stringify(response.data, null, 2));

      // Handle both response structures: response.data.journeys or response.data.data.journeys
      let journeyList = [];
      if (response.data?.journeys) {
        // Direct structure: { journeys: [...] }
        journeyList = response.data.journeys;
        console.log('Using direct response structure: response.data.journeys');
      } else if (response.data?.data?.journeys) {
        // Nested structure: { data: { journeys: [...] } }
        journeyList = response.data.data.journeys;
        console.log('Using nested response structure: response.data.data.journeys');
      }

      if (journeyList && journeyList.length > 0) {
        console.log('Setting journeys:', journeyList.length);
        console.log('Journey details:', journeyList.map(j => ({
          id: j._id,
          status: j.status,
          startAddress: j.startAddress,
          endAddress: j.endAddress
        })));
        setJourneys(journeyList);
      } else {
        console.log('No journeys found in response');
        setJourneys([]);
      }
    } catch (error) {
      console.error('Error fetching journeys:', error);
      console.error('Error response:', error.response);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      console.error('Error message:', error.message);

      // Show alert for debugging
      Alert.alert(
        'Journey Fetch Error',
        `Status: ${error.response?.status}\nMessage: ${error.response?.data?.message || error.message}`
      );

      setJourneys([]);
    }
  };

  /**
   * Validate form
   * @returns {boolean} True if valid
   */
  const validateForm = () => {
    if (expenseCategory === 'journey' && !selectedJourneyId) {
      Alert.alert('Validation Error', 'Please select a journey for journey expense');
      return false;
    }

    if (!category) {
      Alert.alert('Validation Error', 'Please select an expense type');
      return false;
    }

    if (!description.trim()) {
      Alert.alert('Validation Error', 'Please enter a description');
      return false;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Validation Error', 'Please enter a valid amount');
      return false;
    }

    if (files.length === 0) {
      Alert.alert('Validation Error', 'Please attach at least one proof document');
      return false;
    }

    return true;
  };

  /**
   * Handle submit expense
   */
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    // Validate journey selection for journey category
    if (expenseCategory === 'journey' && !selectedJourneyId) {
      Alert.alert('Error', 'Please select a journey for journey expense');
      return;
    }

    try {
      setLoading(true);

      const expenseData = {
        type: category, // Use the new expense type (food, lodging, fuel, etc.)
        expenseCategory: expenseCategory, // 'general' or 'journey'
        description: description.trim(),
        amount: parseFloat(amount),
        date: new Date().toISOString(),
        journeyId: expenseCategory === 'journey' ? selectedJourneyId : undefined,
      };

      console.log('Expense data to be sent:', expenseData);
      console.log('Selected journey ID:', selectedJourneyId);
      console.log('Expense category:', expenseCategory);
      console.log('Expense type:', category);

      // Check if online
      if (!isOnline) {
        // Add to offline queue
        await addToQueue({
          data: {
            ...expenseData,
            attachments: uploadedUrls.map(url => ({
              url: url,
              filename: `proof_${Date.now()}`,
              fileType: 'image/jpeg',
              fileSize: 0
            }))
          },
          files,
          expenseType,
          selectedJourneyId,
        });

        Alert.alert(
          'Saved Offline',
          'No internet connection. Your expense has been saved and will be submitted when you are back online.',
          [
            {
              text: 'OK',
              onPress: () => {
                // Reset form
                resetForm();
              },
            },
          ]
        );
        return;
      }

      // Upload files first
      const uploadedUrls = [];
      for (const file of files) {
        try {
          const uploadResponse = await uploadAPI.uploadFile(file);
          uploadedUrls.push(uploadResponse.data.url);
        } catch (uploadError) {
          console.error('Error uploading file:', uploadError);
          Alert.alert('Upload Error', `Failed to upload ${file.name}`);
        }
      }

      if (uploadedUrls.length === 0) {
        Alert.alert('Error', 'Failed to upload proof documents');
        setLoading(false);
        return;
      }

      // Set type based on category
      expenseData.type = expenseCategory === 'journey' ? 'journey' : category;

      // Create expense with uploaded URLs
      expenseData.attachments = uploadedUrls.map(url => ({
        url: url,
        filename: `proof_${Date.now()}`,
        fileType: 'image/jpeg',
        fileSize: 0 // We don't have file size info
      }));
      const response = await expenseAPI.create(expenseData);

      Alert.alert('Success', 'Expense submitted successfully', [
        {
          text: 'OK',
          onPress: () => {
            resetForm();
            // Optionally navigate to expense list
            // navigation.navigate('ExpenseList');
          },
        },
      ]);
    } catch (error) {
      console.error('Error submitting expense:', error);
      console.error('Error response:', error.response);
      console.error('Error status:', error.response?.status);
      console.error('Error data:', error.response?.data);
      console.error('Expense data being sent:', expenseData);
      
      // If API error, offer to save offline
      Alert.alert(
        'Submission Failed',
        'Failed to submit expense. Would you like to save it offline?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Save Offline',
            onPress: async () => {
              try {
                await addToQueue({
                  data: {
                    type: expenseType === 'journey' ? 'journey' : 'other',
                    category: expenseType === 'journey' ? undefined : category,
                    description: description.trim(),
                    amount: parseFloat(amount),
                    date: new Date().toISOString(),
                    journeyId: expenseType === 'journey' ? selectedJourneyId : undefined,
                    attachments: uploadedUrls.map(url => ({
                      url: url,
                      filename: `proof_${Date.now()}`,
                      fileType: 'image/jpeg',
                      fileSize: 0
                    }))
                  },
                  files,
                  expenseType,
                  selectedJourneyId,
                });
                Alert.alert('Saved', 'Expense saved offline');
                resetForm();
              } catch (queueError) {
                Alert.alert('Error', 'Failed to save offline');
              }
            },
          },
        ]
      );
    } finally {
      setLoading(false);
    }
  };

  /**
   * Reset form
   */
  const resetForm = () => {
    setExpenseCategory('general');
    setExpenseType('other'); // Legacy
    setCategory('food');
    setSelectedJourneyId('');
    setDescription('');
    setAmount('');
    setFiles([]);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Submit Expense</Text>

        {/* Network Status */}
        <View style={[styles.statusBanner, isOnline ? styles.onlineBanner : styles.offlineBanner]}>
          <Text style={styles.statusText}>
            {isOnline ? '✓ Online' : '⚠ Offline - Expenses will be queued'}
          </Text>
        </View>

        {/* Form Card */}
        <View style={styles.card}>
          {/* Expense Category Selector */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Expense Category *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={expenseCategory}
                onValueChange={(value) => {
                  setExpenseCategory(value);
                  // Reset journey selection when switching to general
                  if (value === 'general') {
                    setSelectedJourneyId('');
                  }
                }}
                style={styles.picker}
              >
                <Picker.Item label="General Expense" value="general" />
                <Picker.Item label="Journey Expense" value="journey" />
              </Picker>
            </View>
          </View>

          {/* Expense Type Selector */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Expense Type *</Text>
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={category}
                onValueChange={(value) => setCategory(value)}
                style={styles.picker}
              >
                <Picker.Item label="Food" value="food" />
                <Picker.Item label="Lodging" value="lodging" />
                <Picker.Item label="Fuel" value="fuel" />
                <Picker.Item label="Tickets" value="tickets" />
                <Picker.Item label="Car Rental" value="car_rental" />
                <Picker.Item label="Courier" value="courier" />
                <Picker.Item label="Toll" value="toll" />
                <Picker.Item label="Local Purchase" value="local_purchase" />
                <Picker.Item label="Transport Charges" value="transport_charges" />
                <Picker.Item label="Office Expense" value="office_expense" />
                <Picker.Item label="Others" value="others" />
              </Picker>
            </View>
          </View>

          {/* Journey Selector - Only show for journey expenses */}
          {expenseCategory === 'journey' && (
            <View style={styles.formGroup}>
              <Text style={styles.label}>Select Journey *</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={selectedJourneyId}
                  onValueChange={(value) => setSelectedJourneyId(value)}
                  style={styles.picker}
                >
                  <Picker.Item label="Select a journey..." value="" />
                  {journeys.map((journey) => (
                    <Picker.Item
                      key={journey._id}
                      label={journey.name
                        ? `${journey.name} - ${journey.startAddress || 'Unknown'} → ${journey.endAddress || 'Unknown'}`
                        : `Legacy Journey - ${journey.startAddress || 'Unknown'} → ${journey.endAddress || 'Unknown'} (${new Date(journey.startTimestamp).toLocaleDateString()})`
                      }
                      value={journey._id}
                    />
                  ))}
                </Picker>
              </View>
              {journeys.length === 0 && (
                <Text style={styles.hint}>
                  No completed journeys available. Complete a journey first to attach expenses.
                </Text>
              )}
            </View>
          )}

          {/* Description */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Enter expense description..."
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Amount */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Amount (₹) *</Text>
            <TextInput
              style={styles.input}
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={amount}
              onChangeText={setAmount}
            />
          </View>

          {/* File Uploader */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Proof Documents *</Text>
            <FileUploader files={files} onFilesChange={setFiles} maxFiles={5} />
            <Text style={styles.hint}>
              Upload photos or documents as proof (max 5 files)
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isOnline ? 'Submit Expense' : 'Save Offline'}
              </Text>
            )}
          </TouchableOpacity>

          {/* Reset Button */}
          <TouchableOpacity style={styles.resetButton} onPress={resetForm} disabled={loading}>
            <Text style={styles.resetButtonText}>Reset Form</Text>
          </TouchableOpacity>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsCard}>
          <Text style={styles.instructionsTitle}>Instructions</Text>
          <Text style={styles.instructionText}>• Choose expense type: General or Journey expense</Text>
          <Text style={styles.instructionText}>• For general expenses: Select category (Food/Accessories/Other)</Text>
          <Text style={styles.instructionText}>• For journey expenses: Select from completed journeys</Text>
          <Text style={styles.instructionText}>• Provide a clear description of the expense</Text>
          <Text style={styles.instructionText}>• Enter the exact amount spent</Text>
          <Text style={styles.instructionText}>• Attach photos or documents as proof</Text>
          <Text style={styles.instructionText}>• Images will be automatically compressed</Text>
          <Text style={styles.instructionText}>• Offline submissions will sync when online</Text>
          <Text style={styles.instructionText}>• Journey expenses will be added to journey total after approval</Text>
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
  statusBanner: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  onlineBanner: {
    backgroundColor: '#C6F6D5',
  },
  offlineBanner: {
    backgroundColor: '#FED7D7',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2D3748',
    textAlign: 'center',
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
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
  },
  picker: {
    height: 50,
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
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 12,
    color: '#A0AEC0',
    marginTop: 4,
  },
  submitButton: {
    backgroundColor: '#4299E1',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
    marginBottom: 12,
  },
  submitButtonDisabled: {
    backgroundColor: '#CBD5E0',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  resetButton: {
    backgroundColor: '#E2E8F0',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#2D3748',
    fontSize: 16,
    fontWeight: '600',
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
});

export default ExpenseScreen;

