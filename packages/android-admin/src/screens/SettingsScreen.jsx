import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { settingsAPI } from '../services/api';

const SettingsScreen = () => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    ratePerKm: '',
    costPerMachineVisit: '',
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await settingsAPI.getSettings();
      if (response.data.success) {
        setSettings(response.data.data);
        setFormData({
          ratePerKm: String(response.data.data.ratePerKm || ''),
          costPerMachineVisit: String(response.data.data.costPerMachineVisit || ''),
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await settingsAPI.updateSettings({
        ratePerKm: parseFloat(formData.ratePerKm),
        costPerMachineVisit: parseFloat(formData.costPerMachineVisit),
      });
      Alert.alert('Success', 'Settings updated successfully');
      fetchSettings();
    } catch (error) {
      Alert.alert('Error', 'Failed to update settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <View style={styles.loadingContainer}><ActivityIndicator size="large" color="#2563EB" /></View>;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Admin Settings</Text>
        
        <Text style={styles.label}>Rate per KM (₹)</Text>
        <TextInput
          style={styles.input}
          value={formData.ratePerKm}
          onChangeText={(text) => setFormData({ ...formData, ratePerKm: text })}
          keyboardType="numeric"
          placeholder="Enter rate per km"
        />

        <Text style={styles.label}>Cost per Machine Visit (₹)</Text>
        <TextInput
          style={styles.input}
          value={formData.costPerMachineVisit}
          onChangeText={(text) => setFormData({ ...formData, costPerMachineVisit: text })}
          keyboardType="numeric"
          placeholder="Enter cost per machine visit"
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveButtonText}>Save Settings</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#D1D5DB', borderRadius: 8, padding: 12, fontSize: 16 },
  saveButton: { backgroundColor: '#2563EB', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 24 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default SettingsScreen;

