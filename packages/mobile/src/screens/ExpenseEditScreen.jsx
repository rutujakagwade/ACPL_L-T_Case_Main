/**
 * Expense Edit Screen Component
 * Allows editing of pending expenses with pre-populated data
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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { expenseAPI } from '../services/api';

const ExpenseEditScreen = ({ route, navigation }) => {
  const { expense } = route.params || {};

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
          <Text style={styles.headerTitle}>Edit Expense</Text>
          <View style={styles.headerSpacer} />
        </View>
        <View
          style={[
            styles.content,
            { justifyContent: 'center', alignItems: 'center' },
          ]}
        >
          <Text
            style={{
              fontSize: 16,
              color: '#718096',
              textAlign: 'center',
            }}
          >
            Expense data not available
          </Text>
        </View>
      </View>
    );
  }

  const [formData, setFormData] = useState({
    type: expense.type || 'other',
    description: expense.description || '',
    amount: expense.amount ? expense.amount.toString() : '',
    date: expense.date
      ? new Date(expense.date).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0],
    manualDistance: expense.manualDistance
      ? expense.manualDistance.toString()
      : '',
  });

  const [loading, setLoading] = useState(false);

  const expenseTypes = [
    { value: 'journey', label: 'Journey', icon: 'navigate' },
    { value: 'food', label: 'Food', icon: 'restaurant' },
    { value: 'accessories', label: 'Accessories', icon: 'briefcase' },
    { value: 'other', label: 'Other', icon: 'receipt' },
  ];

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    if (!formData.description.trim()) {
      Alert.alert('Error', 'Please enter a description');
      return false;
    }

    if (formData.type === 'journey' && formData.manualDistance) {
      const distance = parseFloat(formData.manualDistance);
      if (isNaN(distance) || distance <= 0) {
        Alert.alert(
          'Error',
          'Please enter a valid distance for journey expenses'
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const updateData = {
        type: formData.type,
        description: formData.description.trim(),
        date: new Date(formData.date),
      };

      // Add manual distance for journey expenses
      if (formData.type === 'journey' && formData.manualDistance) {
        updateData.manualDistance = parseFloat(formData.manualDistance);
      }

      // Call API to update expense
      await expenseAPI.updateExpense(expense._id, updateData);

      Alert.alert('Success', 'Expense updated successfully', [
        {
          text: 'OK',
          onPress: () => {
            // Navigate back to expense detail or history
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      console.error('Error updating expense:', error);
      Alert.alert(
        'Error',
        error?.response?.data?.message || 'Failed to update expense'
      );
    } finally {
      setLoading(false);
    }
  };

  const renderTypeOption = (typeOption) => {
    const isSelected = formData.type === typeOption.value;
    return (
      <TouchableOpacity
        key={typeOption.value}
        style={[styles.typeOption, isSelected && styles.typeOptionSelected]}
        onPress={() => handleInputChange('type', typeOption.value)}
      >
        <Ionicons
          name={typeOption.icon}
          size={20}
          color={isSelected ? '#FFFFFF' : '#4299E1'}
        />
        <Text
          style={[
            styles.typeOptionText,
            isSelected && styles.typeOptionTextSelected,
          ]}
        >
          {typeOption.label}
        </Text>
      </TouchableOpacity>
    );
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
        <Text style={styles.headerTitle}>Edit Expense</Text>
        <View style={styles.headerSpacer} />
      </View>

      <View style={styles.content}>
        {/* Expense Type Selection */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expense Type</Text>
          <View style={styles.typeGrid}>{expenseTypes.map(renderTypeOption)}</View>
        </View>

        {/* Expense Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Expense Details</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Description *</Text>
            <TextInput
              style={styles.textInput}
              value={formData.description}
              onChangeText={(value) =>
                handleInputChange('description', value)
              }
              placeholder="Enter expense description"
              multiline
              numberOfLines={3}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Amount (₹)</Text>
            <TextInput
              style={[styles.textInput, styles.disabledInput]}
              value={formData.amount}
              editable={false}
              placeholder="0.00"
            />
            <Text style={styles.inputHint}>
              Amount cannot be edited. Contact admin to modify approved amounts.
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>Date *</Text>
            <TextInput
              style={styles.textInput}
              value={formData.date}
              onChangeText={(value) => handleInputChange('date', value)}
              placeholder="YYYY-MM-DD"
            />
          </View>

          {/* Manual Distance for Journey Expenses */}
          {formData.type === 'journey' && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Manual Distance (km)</Text>
              <TextInput
                style={styles.textInput}
                value={formData.manualDistance}
                onChangeText={(value) =>
                  handleInputChange('manualDistance', value)
                }
                placeholder="Enter distance manually (optional)"
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputHint}>
                Leave blank to use GPS distance. Manual distance will override
                GPS data.
              </Text>
            </View>
          )}
        </View>

        {/* Submit Button */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.cancelButton]}
            onPress={() => navigation.goBack()}
            disabled={loading}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.submitButton]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Update Expense</Text>
            )}
          </TouchableOpacity>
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
  content: {
    padding: 16,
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
  typeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  typeOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#F7FAFC',
    flex: 1,
    minWidth: '45%',
    justifyContent: 'center',
  },
  typeOptionSelected: {
    backgroundColor: '#4299E1',
    borderColor: '#4299E1',
  },
  typeOptionText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginLeft: 8,
  },
  typeOptionTextSelected: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#2D3748',
    backgroundColor: '#FFFFFF',
  },
  disabledInput: {
    backgroundColor: '#F7FAFC',
    color: '#A0AEC0',
  },
  inputHint: {
    fontSize: 12,
    color: '#718096',
    marginTop: 4,
    fontStyle: 'italic',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 48,
  },
  cancelButton: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E53E3E',
  },
  cancelButtonText: {
    color: '#E53E3E',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {
    backgroundColor: '#48BB78',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default ExpenseEditScreen;
