/**
 * File Uploader Component
 * Handles image capture, gallery selection, and document picking with compression
 */

import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, Alert, ScrollView } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import * as ImageManipulator from 'expo-image-manipulator';

/**
 * FileUploader Component
 * @param {Object} props - Component props
 * @param {Array} props.files - Array of selected files
 * @param {Function} props.onFilesChange - Callback when files change
 * @param {number} props.maxFiles - Maximum number of files allowed
 */
const FileUploader = ({ files = [], onFilesChange, maxFiles = 5 }) => {
  const [loading, setLoading] = useState(false);

  /**
   * Request camera permission
   */
  const requestCameraPermission = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Camera access is needed to capture photos');
      return false;
    }
    return true;
  };

  /**
   * Request media library permission
   */
  const requestMediaLibraryPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Required', 'Photo library access is needed to select photos');
      return false;
    }
    return true;
  };

  /**
   * Compress image
   * @param {string} uri - Image URI
   * @returns {Promise<string>} Compressed image URI
   */
  const compressImage = async (uri) => {
    try {
      const result = await ImageManipulator.manipulateAsync(
        uri,
        [{ resize: { width: 1200 } }],
        { compress: 0.7, format: ImageManipulator.SaveFormat.JPEG }
      );
      return result.uri;
    } catch (error) {
      console.error('Error compressing image:', error);
      return uri; // Return original if compression fails
    }
  };

  /**
   * Handle camera capture
   */
  const handleCameraCapture = async () => {
    try {
      if (files.length >= maxFiles) {
        Alert.alert('Limit Reached', `You can only upload up to ${maxFiles} files`);
        return;
      }

      const hasPermission = await requestCameraPermission();
      if (!hasPermission) return;

      setLoading(true);

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const compressedUri = await compressImage(asset.uri);

        const newFile = {
          uri: compressedUri,
          name: `photo_${Date.now()}.jpg`,
          type: 'image/jpeg',
        };

        onFilesChange([...files, newFile]);
      }
    } catch (error) {
      console.error('Error capturing photo:', error);
      Alert.alert('Error', 'Failed to capture photo');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle gallery selection
   */
  const handleGalleryPick = async () => {
    try {
      if (files.length >= maxFiles) {
        Alert.alert('Limit Reached', `You can only upload up to ${maxFiles} files`);
        return;
      }

      const hasPermission = await requestMediaLibraryPermission();
      if (!hasPermission) return;

      setLoading(true);

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const asset = result.assets[0];
        const compressedUri = await compressImage(asset.uri);

        const newFile = {
          uri: compressedUri,
          name: `photo_${Date.now()}.jpg`,
          type: 'image/jpeg',
        };

        onFilesChange([...files, newFile]);
      }
    } catch (error) {
      console.error('Error picking photo:', error);
      Alert.alert('Error', 'Failed to pick photo');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle document selection
   */
  const handleDocumentPick = async () => {
    try {
      if (files.length >= maxFiles) {
        Alert.alert('Limit Reached', `You can only upload up to ${maxFiles} files`);
        return;
      }

      setLoading(true);

      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
        copyToCacheDirectory: true,
      });

      if (result.type === 'success') {
        const newFile = {
          uri: result.uri,
          name: result.name,
          type: result.mimeType || 'application/pdf',
        };

        onFilesChange([...files, newFile]);
      }
    } catch (error) {
      console.error('Error picking document:', error);
      Alert.alert('Error', 'Failed to pick document');
    } finally {
      setLoading(false);
    }
  };

  /**
   * Remove file
   * @param {number} index - File index to remove
   */
  const handleRemoveFile = (index) => {
    const newFiles = files.filter((_, i) => i !== index);
    onFilesChange(newFiles);
  };

  /**
   * Get file type icon
   * @param {string} type - File MIME type
   * @returns {string} Icon emoji
   */
  const getFileIcon = (type) => {
    if (type.startsWith('image/')) return '🖼️';
    if (type === 'application/pdf') return '📄';
    return '📎';
  };

  return (
    <View style={styles.container}>
      {/* Upload Buttons */}
      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.uploadButton, styles.cameraButton]}
          onPress={handleCameraCapture}
          disabled={loading || files.length >= maxFiles}
        >
          <Text style={styles.buttonIcon}>📷</Text>
          <Text style={styles.buttonText}>Camera</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.uploadButton, styles.galleryButton]}
          onPress={handleGalleryPick}
          disabled={loading || files.length >= maxFiles}
        >
          <Text style={styles.buttonIcon}>🖼️</Text>
          <Text style={styles.buttonText}>Gallery</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.uploadButton, styles.documentButton]}
          onPress={handleDocumentPick}
          disabled={loading || files.length >= maxFiles}
        >
          <Text style={styles.buttonIcon}>📎</Text>
          <Text style={styles.buttonText}>Document</Text>
        </TouchableOpacity>
      </View>

      {/* File Count */}
      <Text style={styles.fileCount}>
        {files.length} / {maxFiles} files selected
      </Text>

      {/* Selected Files */}
      {files.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filesContainer}>
          {files.map((file, index) => (
            <View key={index} style={styles.fileItem}>
              {file.type.startsWith('image/') ? (
                <Image source={{ uri: file.uri }} style={styles.fileImage} />
              ) : (
                <View style={styles.filePlaceholder}>
                  <Text style={styles.fileIcon}>{getFileIcon(file.type)}</Text>
                </View>
              )}
              <Text style={styles.fileName} numberOfLines={1}>
                {file.name}
              </Text>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemoveFile(index)}
              >
                <Text style={styles.removeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}

      {loading && <Text style={styles.loadingText}>Processing...</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 12,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  uploadButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  cameraButton: {
    backgroundColor: '#EBF8FF',
    borderColor: '#4299E1',
  },
  galleryButton: {
    backgroundColor: '#F0FFF4',
    borderColor: '#48BB78',
  },
  documentButton: {
    backgroundColor: '#FFFAF0',
    borderColor: '#ED8936',
  },
  buttonIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  buttonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2D3748',
  },
  fileCount: {
    fontSize: 12,
    color: '#718096',
    marginBottom: 8,
  },
  filesContainer: {
    marginTop: 8,
  },
  fileItem: {
    width: 100,
    marginRight: 12,
    position: 'relative',
  },
  fileImage: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
  },
  filePlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileIcon: {
    fontSize: 40,
  },
  fileName: {
    fontSize: 10,
    color: '#4A5568',
    marginTop: 4,
  },
  removeButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#F56565',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  loadingText: {
    fontSize: 12,
    color: '#4299E1',
    textAlign: 'center',
    marginTop: 8,
  },
});

export default FileUploader;

