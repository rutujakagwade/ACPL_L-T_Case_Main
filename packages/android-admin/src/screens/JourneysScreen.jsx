import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { journeyAPI } from '../services/api';

const JourneysScreen = ({ navigation }) => {
  const [journeys, setJourneys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchJourneys();
  }, [filter]);

  const fetchJourneys = async () => {
    try {
      setLoading(true);
      const response = await journeyAPI.getJourneys({ status: filter });
      if (response.data.success) {
        setJourneys(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching journeys:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchJourneys();
  };

  const renderJourney = ({ item }) => (
    <TouchableOpacity
      style={styles.journeyCard}
      onPress={() => navigation.navigate('JourneyDetail', { journeyId: item._id })}
    >
      <Text style={styles.journeyUser}>{item.user?.name}</Text>
      <Text style={styles.journeyDistance}>{item.distance} km</Text>
      <Text style={styles.journeyDate}>{new Date(item.date).toLocaleDateString()}</Text>
      <View style={[styles.statusBadge, { backgroundColor: item.status === 'approved' ? '#10B981' : item.status === 'rejected' ? '#EF4444' : '#F59E0B' }]}>
        <Text style={styles.statusText}>{item.status}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        {['pending', 'approved', 'rejected'].map((status) => (
          <TouchableOpacity
            key={status}
            style={[styles.filterButton, filter === status && styles.filterButtonActive]}
            onPress={() => setFilter(status)}
          >
            <Text style={[styles.filterText, filter === status && styles.filterTextActive]}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading && journeys.length === 0 ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <FlatList
          data={journeys}
          renderItem={renderJourney}
          keyExtractor={(item) => item._id}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={<View style={styles.emptyContainer}><Text style={styles.emptyText}>No journeys found</Text></View>}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  filterContainer: { flexDirection: 'row', padding: 16, backgroundColor: '#fff', gap: 8 },
  filterButton: { flex: 1, padding: 12, borderRadius: 8, backgroundColor: '#F3F4F6', alignItems: 'center' },
  filterButtonActive: { backgroundColor: '#2563EB' },
  filterText: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  filterTextActive: { color: '#fff' },
  journeyCard: { backgroundColor: '#fff', marginHorizontal: 16, marginVertical: 8, padding: 16, borderRadius: 8, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.1, shadowRadius: 4, elevation: 3 },
  journeyUser: { fontSize: 16, fontWeight: 'bold', color: '#1F2937', marginBottom: 4 },
  journeyDistance: { fontSize: 14, color: '#2563EB', marginBottom: 4 },
  journeyDate: { fontSize: 12, color: '#9CA3AF', marginBottom: 8 },
  statusBadge: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 4 },
  statusText: { fontSize: 12, color: '#fff', fontWeight: '600' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#6B7280' },
});

export default JourneysScreen;

