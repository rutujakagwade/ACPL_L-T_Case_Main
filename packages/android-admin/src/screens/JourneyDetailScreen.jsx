import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { journeyAPI } from '../services/api';

const JourneyDetailScreen = ({ route, navigation }) => {
  const { journeyId } = route.params;
  const [journey, setJourney] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchJourney();
  }, []);

  const fetchJourney = async () => {
    try {
      const response = await journeyAPI.getJourneyById(journeyId);
      if (response.data.success) {
        setJourney(response.data.data);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch journey details');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    try {
      await journeyAPI.approveJourney(journeyId, {});
      Alert.alert('Success', 'Journey approved');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to approve journey');
    }
  };

  const handleReject = async () => {
    try {
      await journeyAPI.rejectJourney(journeyId, {});
      Alert.alert('Success', 'Journey rejected');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', 'Failed to reject journey');
    }
  };

  if (loading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.label}>User</Text>
        <Text style={styles.value}>{journey?.user?.name}</Text>
        <Text style={styles.label}>Distance</Text>
        <Text style={styles.value}>{journey?.distance} km</Text>
        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>{journey?.status}</Text>
        {journey?.status === 'pending' && (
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

export default JourneyDetailScreen;

