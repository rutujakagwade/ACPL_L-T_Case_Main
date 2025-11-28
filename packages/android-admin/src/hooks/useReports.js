import { useState, useCallback } from 'react';
import { reportsAPI } from '../services/api';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';

/**
 * Custom hook for report generation and download
 */
export const useReports = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  // Generate and download report
  const generateReport = useCallback(async (params) => {
    const { startDate, endDate, format = 'excel', status = 'all' } = params;

    try {
      setLoading(true);
      setError(null);
      setProgress(0);

      // Validate dates
      if (!startDate || !endDate) {
        throw new Error('Start date and end date are required');
      }

      if (new Date(startDate) > new Date(endDate)) {
        throw new Error('Start date must be before end date');
      }

      setProgress(25);

      // Call API to generate report
      const response = await reportsAPI.generateReport({
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        format,
        status,
      });

      setProgress(50);

      // Determine file extension
      const fileExtension = format === 'excel' ? 'xlsx' : 'csv';
      const fileName = `expense_report_${new Date().getTime()}.${fileExtension}`;
      const fileUri = FileSystem.documentDirectory + fileName;

      setProgress(75);

      // Save file to device
      await FileSystem.writeAsStringAsync(fileUri, response.data, {
        encoding: FileSystem.EncodingType.Base64,
      });

      setProgress(90);

      // Share/download file
      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(fileUri, {
          mimeType: format === 'excel' 
            ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            : 'text/csv',
          dialogTitle: 'Download Expense Report',
          UTI: format === 'excel' ? 'com.microsoft.excel.xlsx' : 'public.comma-separated-values-text',
        });
      }

      setProgress(100);

      return {
        success: true,
        fileName,
        fileUri,
      };
    } catch (err) {
      const errorMessage = err.response?.data?.message || err.message || 'Failed to generate report';
      setError(errorMessage);
      console.error('Error generating report:', err);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  }, []);

  // Generate Excel report
  const generateExcelReport = useCallback(async (startDate, endDate, status = 'all') => {
    return generateReport({ startDate, endDate, format: 'excel', status });
  }, [generateReport]);

  // Generate CSV report
  const generateCSVReport = useCallback(async (startDate, endDate, status = 'all') => {
    return generateReport({ startDate, endDate, format: 'csv', status });
  }, [generateReport]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    loading,
    error,
    progress,
    generateReport,
    generateExcelReport,
    generateCSVReport,
    clearError,
  };
};

export default useReports;

