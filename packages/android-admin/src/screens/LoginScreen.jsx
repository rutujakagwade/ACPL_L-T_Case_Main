/**
 * Login Screen for Android Admin
 * CRITICAL: Only allows admin and superadmin roles
 */

import React, { useState } from 'react';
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
  ScrollView,
  Image,
} from 'react-native';
import { useAuth } from '../context/AuthContext';

const LoginScreen = () => {
  const { login, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  /**
   * Handle login with role-based access control
   * CRITICAL: Blocks users with role !== 'admin' and role !== 'superadmin'
   */
  const handleSubmit = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Error', 'Please enter both email and password');
      return;
    }

    try {
      setLoading(true);

      // Attempt login - AuthContext will update user state automatically
      await login(email.trim(), password);

      // If login succeeds, user is admin/superadmin (checked in AuthContext)
      // Navigation will automatically update via AuthContext state change
    } catch (error) {
      console.error('Login error:', error);
      
      // Check if error is due to role restriction
      if (error.message === 'Access restricted to admin users') {
        Alert.alert(
          'Access Denied',
          'Access restricted to admin users. This application is only for administrators.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Login Failed',
          error.response?.data?.message || error.message || 'Invalid credentials. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            {/* Primary Branding Group */}
            <View style={styles.primaryBrand}>
              <Image
                source={require('../../assets/ssheavy-logo.jpg')}
                style={styles.ssheavyLogo}
                resizeMode="contain"
              />
              <View style={styles.brandText}>
                <Text style={styles.brandTitle}>SSHeavy</Text>
                <Text style={styles.brandTagline}>CASE CONSTRUCTION DEALER</Text>
              </View>
            </View>

            {/* Secondary Branding */}
            <View style={styles.secondaryBrand}>
              <Text style={styles.appName}>Concur</Text>
              <Text style={styles.appSubtitle}>Field Agent Portal</Text>
            </View>

            <Text style={styles.description}>
              Sign in with your admin credentials
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={styles.input}
                placeholder="admin@fieldx.com"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                editable={!loading && !isLoading}
              />
            </View>

            {/* Password Input */}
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
                editable={!loading && !isLoading}
              />
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.button, (loading || isLoading) && styles.buttonDisabled]}
              onPress={handleSubmit}
              disabled={loading || isLoading}
            >
              {loading || isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>
              FieldX Admin Portal v2.0.0
            </Text>
            <Text style={styles.footerSubtext}>
              For administrators only
            </Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB', /* Light cool gray */
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  /* Primary Branding Group */
  primaryBrand: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  ssheavyLogo: {
    width: 70,
    height: 70,
    borderRadius: 12,
  },
  brandText: {
    marginLeft: 16,
    justifyContent: 'center',
  },
  brandTitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#1F2937', /* Cool gray */
    letterSpacing: -0.5,
    lineHeight: 38,
  },
  brandTagline: {
    fontSize: 9,
    fontWeight: '500',
    color: '#6B7280', /* Cool gray */
    letterSpacing: 0.3,
    marginTop: 2,
    lineHeight: 12,
  },
  /* Secondary Branding */
  secondaryBrand: {
    alignItems: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 26,
    fontWeight: '600',
    color: '#3B82F6', /* Electric blue */
    marginBottom: 4,
  },
  appSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280', /* Cool gray */
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1F2937', /* Cool gray */
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 2,
    borderColor: '#E5E7EB',
    borderRadius: 10,
    padding: 14,
    fontSize: 16,
    color: '#1F2937',
  },
  button: {
    backgroundColor: '#3B82F6', /* Electric blue */
    borderRadius: 10,
    padding: 16,
    alignItems: 'center',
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
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    alignItems: 'center',
    marginTop: 32,
  },
  footerText: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 4,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#9CA3AF',
  },
});

export default LoginScreen;


