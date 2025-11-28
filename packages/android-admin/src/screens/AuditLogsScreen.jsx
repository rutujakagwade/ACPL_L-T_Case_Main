import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator, RefreshControl } from 'react-native';
import { auditAPI } from '../services/api';

const AuditLogsScreen = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchLogs();
  }, []);

  const fetchLogs = async () => {
    try {
      setLoading(true);
      const response = await auditAPI.getAuditLogs({ limit: 50 });
      if (response.data.success) {
        setLogs(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching audit logs:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchLogs();
  };

  const renderLog = ({ item }) => (
    <View style={styles.logCard}>
      <Text style={styles.logAction}>{item.action}</Text>
      <Text style={styles.logUser}>{item.performedBy?.name || 'System'}</Text>
      <Text style={styles.logDate}>{new Date(item.timestamp).toLocaleString()}</Text>
      {item.details && <Text style={styles.logDetails}>{item.details}</Text>}
    </View>
  );

  if (loading && logs.length === 0) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={logs}
        renderItem={renderLog}
        keyExtractor={(item) => item._id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No audit logs found</Text></View>}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  logCard: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 8, padding: 16, borderRadius: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  logAction: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  logUser: { fontSize: 14, color: '#2563EB', marginBottom: 4 },
  logDate: { fontSize: 12, color: '#9CA3AF', marginBottom: 4 },
  logDetails: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6B7280' },
});

export default AuditLogsScreen;

