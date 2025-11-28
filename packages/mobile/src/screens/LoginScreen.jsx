/**
 * Login Screen Component
 * Handles user authentication for the mobile app
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Image,
} from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';

/**
 * LoginScreen Component
 */
const LoginScreen = ({ navigation, route, onLoginSuccess }) => {
  // Avoid passing functions via route params. Prefer prop `onLoginSuccess`.
  const loginCallback = onLoginSuccess || route?.params?.handleLogin;

  useEffect(() => {
    const handleLoginFromParams = route?.params?.handleLogin;
    if (!onLoginSuccess && handleLoginFromParams) {
      // Remove the function from params to avoid serialization warnings
      navigation.setParams({ handleLogin: undefined });
    }
  }, [onLoginSuccess, route?.params?.handleLogin]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Handle login
   */
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      setLoading(true);

      const response = await authAPI.login(email.trim(), password);

      // Store token and user data
      await SecureStore.setItemAsync('authToken', response.data.accessToken);
      await SecureStore.setItemAsync('userData', JSON.stringify(response.data.user));

      // After successful login, set isAuthenticated via callback prop if present
      if (loginCallback) {
        try {
          loginCallback();
        } catch (err) {
          console.warn('Login callback error', err);
        }
      }
    } catch (error) {
      console.error('Login error:', error, error.message, error.toJSON ? error.toJSON() : null);
      const message =
        error.response?.data?.message ||
        (error.message && error.message !== 'Network Error' ? error.message : 'Network Error: Please check server connection');
      Alert.alert('Login Failed', message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.content}>
        <View style={styles.primaryBrand}>
          <Image
            source={require('../../assets/ssheavy-logo.jpg')}
            style={styles.ssheavyLogoSmall}
            resizeMode="contain"
          />
          <View style={styles.brandText}>
            <Text style={styles.brandTitleSmall}>Concur</Text>
            <Text style={styles.brandTaglineSmall}>Field Agent Portal</Text>
          </View>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.buttonText}>Login</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* SSHeavy Branding at Bottom */}
        <View style={styles.ssheavyBottom}>
          <Image
            source={require('../../assets/ssheavy-logo.jpg')}
            style={styles.ssheavyLogoBottom}
            resizeMode="contain"
          />
          <View style={styles.ssheavyText}>
            <Text style={styles.ssheavyName}>SSHeavy</Text>
            <Text style={styles.ssheavyTagline}>Case Construction Dealer</Text>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', /* Light cool gray background */
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  /* Primary Branding Group */
  primaryBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  ssheavyLogoSmall: {
    width: 50,
    height: 50,
    borderRadius: 8,
  },
  brandText: {
    marginLeft: 14,
    justifyContent: 'center',
  },
  brandTitleSmall: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1F2937',
    letterSpacing: -0.3,
    lineHeight: 32,
  },
  brandTaglineSmall: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.2,
    marginTop: 2,
    lineHeight: 14,
  },
  form: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 8,
    letterSpacing: 0.1,
  },
  input: {
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1F2937',
    backgroundColor: '#F9FAFB',
  },
  button: {
    backgroundColor: '#3B82F6', /* Electric blue */
    paddingVertical: 16,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 52,
    marginTop: 8,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    backgroundColor: '#9CA3AF',
    shadowOpacity: 0,
    elevation: 0,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  ssheavyBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 32,
    paddingTop: 20,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 130, 246, 0.2)',
  },
  ssheavyLogoBottom: {
    width: 36,
    height: 36,
    borderRadius: 6,
    opacity: 0.8,
  },
  ssheavyText: {
    flexDirection: 'column',
    alignItems: 'flex-start',
    marginLeft: 12,
  },
  ssheavyName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1F2937',
    marginBottom: 2,
    letterSpacing: 0.2,
  },
  ssheavyTagline: {
    fontSize: 9,
    fontWeight: '600',
    color: '#6B7280',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});

export default LoginScreen;