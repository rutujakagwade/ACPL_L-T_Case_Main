import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { expenseAPI } from '../services/api';

const ExpenseDetailScreen = ({ route, navigation }) => {
  const { expenseId } = route.params;
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchExpense();
  }, []);

  const fetchExpense = async () => {
    try {
      const response = await expenseAPI.getExpenseById(expenseId);
      if (response.data.success) {
        setExpense(response.data.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch expense details');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await expenseAPI.approveExpense(expenseId, {});
      Alert.alert('Success', 'Expense approved');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to approve expense');
    }
  };

  const handleReject = async () => {
    try {
      await expenseAPI.rejectExpense(expenseId, {});
      Alert.alert('Success', 'Expense rejected');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to reject expense');
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>Type</Text>
        <Text style={styles.value}>{expense?.type}</Text>
        
        <Text style={styles.label}>Amount</Text>
        <Text style={styles.value}>₹{expense?.amount}</Text>
        
        <Text style={styles.label}>User</Text>
        <Text style={styles.value}>{expense?.user?.name}</Text>
        
        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>{expense?.status}</Text>

        {expense?.status === 'pending' && (
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.rejectButton} onPress={handleReject}>
              <Text style={styles.buttonText}>Reject</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.approveButton} onPress={handleApprove}>
              <Text style={styles.buttonText}>Approve</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 },
  value: { fontSize: 16, color: '#1F2937', padding: 12, backgroundColor: '#fff', borderRadius: 8 },
  buttonRow: { flexDirection: 'row', marginTop: 24, gap: 12 },
  rejectButton: { flex: 1, backgroundColor: '#EF4444', padding: 16, borderRadius: 8, alignItems: 'center' },
  approveButton: { flex: 1, backgroundColor: '#10B981', padding: 16, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default ExpenseDetailScreen;

