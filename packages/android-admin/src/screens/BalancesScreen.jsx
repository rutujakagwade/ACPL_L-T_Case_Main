import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl, Alert, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { userAPI } from '../services/api';

const BalancesScreen = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await userAPI.getUsers();
      if (response.data.success) {
        setUsers(response.data.data.filter(u => u.role === 'user'));
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchUsers();
  };

  const handleUpdateBalance = (userId, currentBalance) => {
    Alert.prompt(
      'Update Balance',
      'Enter amount to add or subtract:',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Add',
          onPress: async (amount) => {
            try {
              await userAPI.updateUserBalance(userId, parseFloat(amount), 'add');
              Alert.alert('Success', 'Balance updated');
              fetchUsers();
            } catch (error) {
              Alert.alert('Error', 'Failed to update balance');
            }
          },
        },
        {
          text: 'Subtract',
          onPress: async (amount) => {
            try {
              await userAPI.updateUserBalance(userId, parseFloat(amount), 'subtract');
              Alert.alert('Success', 'Balance updated');
              fetchUsers();
            } catch (error) {
              Alert.alert('Error', 'Failed to update balance');
            }
          },
        },
      ],
      'plain-text'
    );
  };

  const renderUser = ({ item }) => (
    <View style={styles.userCard}>
      <View style={styles.userInfo}>
        <Text style={styles.userName}>{item.name}</Text>
        <Text style={styles.userEmail}>{item.email}</Text>
        <Text style={[styles.balance, item.balance < 0 && styles.negativeBalance]}>
          Balance: ₹{item.balance || 0}
        </Text>
      </View>
      <TouchableOpacity
        style={styles.updateButton}
        onPress={() => handleUpdateBalance(item._id, item.balance)}
      >
        <Ionicons name="create-outline" size={24} color="#2563EB" />
      </TouchableOpacity>
    </View>
  );

  if (loading && users.length === 0) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={users}
        renderItem={renderUser}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No users found</Text></View>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  userCard: { flexDirection: 'row', backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 8, padding: 16, borderRadius: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  userInfo: { flex: 1 },
  userName: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  userEmail: { fontSize: 14, color: '#6B7280', marginBottom: 8 },
  balance: { fontSize: 16, fontWeight: '600', color: '#10B981' },
  negativeBalance: { color: '#EF4444' },
  updateButton: { justifyContent: 'center', padding: 8 },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6B7280' },
});

export default BalancesScreen;

