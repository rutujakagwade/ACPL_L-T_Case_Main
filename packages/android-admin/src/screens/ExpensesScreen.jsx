/**
 * Expenses Screen - Expense Approval Workflow
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useExpenses } from '../hooks';

const ExpensesScreen = ({ navigation }) => {
  const { expenses, loading, error, refreshing, status, refresh, changeStatusFilter } = useExpenses('pending');

  useEffect(() => {
    if (error) {
      console.error('Error fetching expenses:', error);
    }
  }, [error]);

  const renderExpense = ({ item }) => (
    <TouchableOpacity
      style={styles.expenseCard}
      onPress={() => navigation.navigate('ExpenseDetail', { expenseId: item._id })}
    >
      <View style={styles.expenseHeader}>
        <Text style={styles.expenseType}>{item.type}</Text>
        <Text style={styles.expenseAmount}>₹{item.amount}</Text>
      </View>
      <Text style={styles.expenseUser}>{item.user?.name}</Text>
      <Text style={styles.expenseDate}>
        {new Date(item.date).toLocaleDateString()}
      </Text>
      <View style={[styles.statusBadge, getStatusStyle(item.status)]}>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  const getStatusStyle = (status) => {
    switch (status) {
      case 'approved':
        return { backgroundColor: '#10B981' };
      case 'rejected':
        return { backgroundColor: '#EF4444' };
      default:
        return { backgroundColor: '#F59E0B' };
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        {['pending', 'approved', 'rejected'].map((filterStatus) => (
          <TouchableOpacity
            key={filterStatus}
            style={[styles.filterButton, status === filterStatus && styles.filterButtonActive]}
            onPress={() => changeStatusFilter(filterStatus)}
          >
            <Text style={[styles.filterText, status === filterStatus && styles.filterTextActive]}>
              {filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && expenses.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={expenses}
          renderItem={renderExpense}
          keyExtractor={(item) => item._id}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No expenses found</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#fff',
    gap: 8,
  },
  filterButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#2563EB',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B7280',
  },
  filterTextActive: {
    color: '#fff',
  },
  expenseCard: {
    backgroundColor: '#fff',
    marginHorizontal: 16,
    marginVertical: 8,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  expenseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  expenseType: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  expenseAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2563EB',
  },
  expenseUser: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  expenseDate: {
    fontSize: 12,
    color: '#9CA3AF',
    marginBottom: 8,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
  },
});

export default ExpensesScreen;

