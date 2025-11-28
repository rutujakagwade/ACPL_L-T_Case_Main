/**
 * Dashboard Screen
 * Displays KPIs, statistics, and recent activity
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { useDashboard } from '../hooks';

const DashboardScreen = ({ navigation }) => {
  const { user, logout } = useAuth();
  const { stats, recentActivity, loading, error, refreshing, refresh } = useDashboard();

  useEffect(() => {
    if (error) {
      console.error('Error fetching dashboard data:', error);
    }
  }, [error]);

  const handleLogout = async () => {
    await logout();
  };

  if (loading && !stats) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Admin'}</Text>
        </View>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Ionicons name="log-out-outline" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        <StatCard
          title="Total Expenses"
          value={stats?.totalExpenses || 0}
          icon="receipt-outline"
          color="#2563EB"
        />
        <StatCard
          title="Pending Approvals"
          value={stats?.pendingExpenses || 0}
          icon="time-outline"
          color="#F59E0B"
        />
        <StatCard
          title="Total Journeys"
          value={stats?.totalJourneys || 0}
          icon="car-outline"
          color="#10B981"
        />
        <StatCard
          title="Active Users"
          value={stats?.activeUsers || 0}
          icon="people-outline"
          color="#8B5CF6"
        />
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          <ActionCard
            title="Expense Approvals"
            subtitle="Review and approve pending expenses"
            icon="receipt-outline"
            color="#10B981"
            onPress={() => navigation.navigate('Expenses')}
          />
          <ActionCard
            title="Employee Management"
            subtitle="Manage field agents and admins"
            icon="people-outline"
            color="#2563EB"
            onPress={() => navigation.navigate('Users')}
          />
          <ActionCard
            title="Journey Records"
            subtitle="View all journey tracking data"
            icon="navigate-outline"
            color="#8B5CF6"
            onPress={() => navigation.navigate('Journeys')}
          />
          <ActionCard
            title="Balance Management"
            subtitle="Add balance to employee accounts"
            icon="wallet-outline"
            color="#F59E0B"
            onPress={() => navigation.navigate('Balances')}
          />
          <ActionCard
            title="Reports"
            subtitle="Generate detailed reports"
            icon="document-text-outline"
            color="#EF4444"
            onPress={() => navigation.navigate('Reports')}
          />
          <ActionCard
            title="Admin Settings"
            subtitle="Configure system settings"
            icon="settings-outline"
            color="#6B7280"
            onPress={() => navigation.navigate('Settings')}
          />
        </View>
      </View>
    </ScrollView>
  );
};

const StatCard = ({ title, value, icon, color }) => (
  <View style={[styles.statCard, { borderLeftColor: color }]}>
    <View style={styles.statHeader}>
      <Ionicons name={icon} size={24} color={color} />
      <Text style={styles.statValue}>{value}</Text>
    </View>
    <Text style={styles.statTitle}>{title}</Text>
  </View>
);

const ActionCard = ({ title, subtitle, icon, color, onPress }) => (
  <TouchableOpacity
    style={styles.actionCard}
    onPress={onPress}
  >
    <View style={styles.actionIconContainer}>
      <Ionicons name={icon} size={32} color={color} />
    </View>
    <View style={styles.actionContent}>
      <Text style={styles.actionTitle}>{title}</Text>
      {subtitle && <Text style={styles.actionSubtitle}>{subtitle}</Text>}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  greeting: {
    fontSize: 14,
    color: '#6B7280',
  },
  userName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  logoutButton: {
    padding: 8,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: '1%',
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statTitle: {
    fontSize: 12,
    color: '#6B7280',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 12,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    margin: '1%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    minHeight: 120,
  },
  actionIconContainer: {
    marginBottom: 8,
  },
  actionContent: {
    flex: 1,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937',
    marginBottom: 4,
  },
  actionSubtitle: {
    fontSize: 11,
    color: '#6B7280',
    lineHeight: 14,
  },
});

export default DashboardScreen;


