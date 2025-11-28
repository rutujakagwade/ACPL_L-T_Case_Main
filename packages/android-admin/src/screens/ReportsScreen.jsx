import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { reportsAPI } from '../services/api';

const ReportsScreen = () => {
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());

  const handleGenerateReport = async (format) => {
    try {
      setLoading(true);
      const response = await reportsAPI.generateReport({
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        format,
        status: 'approved',
      });

      const fileUri = FileSystem.documentDirectory + `report.${format}`;
      await FileSystem.writeAsStringAsync(fileUri, response.data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      await Sharing.shareAsync(fileUri);
      Alert.alert('Success', 'Report generated successfully');
    } catch (error) {
      console.error('Error generating report:', error);
      Alert.alert('Error', 'Failed to generate report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Generate Reports</Text>
        <Text style={styles.description}>
          Download expense reports in Excel or CSV format
        </Text>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={[styles.button, styles.excelButton]}
            onPress={() => handleGenerateReport('excel')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Download Excel</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.csvButton]}
            onPress={() => handleGenerateReport('csv')}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Download CSV</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#1F2937', marginBottom: 8 },
  description: { fontSize: 14, color: '#6B7280', marginBottom: 24 },
  buttonContainer: { gap: 12 },
  button: { padding: 16, borderRadius: 8, alignItems: 'center' },
  excelButton: { backgroundColor: '#10B981' },
  csvButton: { backgroundColor: '#2563EB' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});

export default ReportsScreen;

