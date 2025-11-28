/**
 * FieldX Android Admin Application
 * Main entry point for the React Native admin application
 */

console.log('App.js: Starting app initialization');

import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator, DrawerContentScrollView, DrawerItemList } from '@react-navigation/drawer';
import { StatusBar } from 'expo-status-bar';
import * as SecureStore from 'expo-secure-store';
import { ActivityIndicator, View, StyleSheet, Text, TouchableOpacity, Image } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import UsersScreen from './src/screens/UsersScreen';
import UserDetailScreen from './src/screens/UserDetailScreen';
import ExpensesScreen from './src/screens/ExpensesScreen';
import ExpenseDetailScreen from './src/screens/ExpenseDetailScreen';
import JourneysScreen from './src/screens/JourneysScreen';
import JourneyDetailScreen from './src/screens/JourneyDetailScreen';
import ReportsScreen from './src/screens/ReportsScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import AuditLogsScreen from './src/screens/AuditLogsScreen';
import BalancesScreen from './src/screens/BalancesScreen';

// Import context
import { AuthProvider, useAuth } from './src/context/AuthContext';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

/**
 * Custom Drawer Content with Branding
 */
function CustomDrawerContent(props) {
  console.log('CustomDrawerContent: Rendering drawer content');
  return (
    <DrawerContentScrollView {...props}>
      <View style={styles.drawerHeader}>
        {/* Primary Branding Group */}
        <View style={styles.drawerPrimaryBrand}>
          <Image
            source={require('./assets/ssheavy-logo.jpg')}
            style={styles.drawerSsheavyLogo}
            resizeMode="contain"
          />
          <View style={styles.drawerBrandText}>
            <Text style={styles.drawerBrandTitle}>SSHeavy</Text>
            <Text style={styles.drawerBrandTagline}>CASE CONSTRUCTION DEALER</Text>
          </View>
        </View>

        {/* Secondary Branding */}
        <View style={styles.drawerSecondaryBrand}>
          <Text style={styles.drawerAppName}>Concur</Text>
          <Text style={styles.drawerAppSubtitle}>Field Agent Portal</Text>
        </View>

        {/* Divider */}
        <View style={styles.drawerDivider} />

        {/* Case Construction Logo */}
        <View style={styles.drawerCaseLogoContainer}>
          <Image
            source={require('./assets/case-logo.png')}
            style={styles.drawerCaseLogo}
            resizeMode="contain"
          />
        </View>
      </View>
      <DrawerItemList {...props} />
    </DrawerContentScrollView>
  );
}

/**
 * Main Drawer Navigator for authenticated admin users
 */
function AdminDrawer({ handleLogout }) {
  const { user } = useAuth();

  return (
    <Drawer.Navigator
      initialRouteName="Dashboard"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={({ navigation }) => ({
        headerStyle: {
          backgroundColor: '#3B82F6', /* Electric blue */
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        drawerActiveTintColor: '#3B82F6', /* Electric blue */
        drawerInactiveTintColor: '#6B7280',
        headerLeft: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginLeft: 15 }}>
            <TouchableOpacity onPress={() => navigation.navigate('Dashboard')} style={{ marginRight: 15 }}>
              <Ionicons name="home" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        ),
        headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 15 }}>
            <Text style={{ color: '#fff', marginRight: 10, fontSize: 12 }}>
              {user?.name || user?.email}
            </Text>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        ),
      })}
    >
      <Drawer.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="grid-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Users"
        component={UsersScreen}
        options={{
          title: 'User Management',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="people-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Expenses"
        component={ExpensesScreen}
        options={{
          title: 'Expense Approvals',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="receipt-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Journeys"
        component={JourneysScreen}
        options={{
          title: 'Journey Approvals',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="navigate-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Balances"
        component={BalancesScreen}
        options={{
          title: 'User Balances',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="wallet-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Reports"
        component={ReportsScreen}
        options={{
          title: 'Reports',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="document-text-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          title: 'Admin Settings',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="settings-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="AuditLogs"
        component={AuditLogsScreen}
        options={{
          title: 'Audit Logs',
          drawerIcon: ({ color, size }) => (
            <Ionicons name="list-outline" size={size} color={color} />
          ),
        }}
      />
    </Drawer.Navigator>
  );
}

/**
 * Navigation Component (uses auth context)
 */
function AppNavigator() {
  console.log('AppNavigator: Initializing navigation');
  const { user, logout, isLoading } = useAuth();

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // Show loading screen while checking auth
  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  return (
    <NavigationContainer>
      {user ? (
        // Authenticated: Show admin drawer + detail screens
        <Stack.Navigator
          screenOptions={{
            headerStyle: {
              backgroundColor: '#2563EB',
            },
            headerTintColor: '#fff',
            headerTitleStyle: {
              fontWeight: 'bold',
            },
            headerBackTitleVisible: false,
          }}
        >
          <Stack.Screen
            name="AdminDrawer"
            options={{ headerShown: false }}
          >
            {() => <AdminDrawer handleLogout={handleLogout} />}
          </Stack.Screen>
          <Stack.Screen
            name="UserDetail"
            component={UserDetailScreen}
            options={{ title: 'User Details' }}
          />
          <Stack.Screen
            name="ExpenseDetail"
            component={ExpenseDetailScreen}
            options={{ title: 'Expense Details' }}
          />
          <Stack.Screen
            name="JourneyDetail"
            component={JourneyDetailScreen}
            options={{ title: 'Journey Details' }}
          />
        </Stack.Navigator>
      ) : (
        // Not authenticated: Show login screen
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

/**
 * Main App Component
 * Wraps everything in AuthProvider and GestureHandlerRootView
 */
export default function App() {
  console.log('App: Rendering main App component');
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: '#6B7280',
  },
  drawerHeader: {
    padding: 24,
    paddingTop: 48,
    backgroundColor: '#374151', /* Cool gray */
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 130, 246, 0.3)', /* Electric blue */
  },
  /* Primary Branding Group */
  drawerPrimaryBrand: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  drawerSsheavyLogo: {
    width: 60,
    height: 60,
    borderRadius: 10,
  },
  drawerBrandText: {
    marginLeft: 14,
    justifyContent: 'center',
  },
  drawerBrandTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  drawerBrandTagline: {
    fontSize: 8,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.8)',
    letterSpacing: 0.3,
    marginTop: 2,
    lineHeight: 10,
  },
  /* Secondary Branding */
  drawerSecondaryBrand: {
    alignItems: 'center',
    marginBottom: 16,
  },
  drawerAppName: {
    fontSize: 22,
    fontWeight: '600',
    color: '#3B82F6', /* Electric blue */
    marginBottom: 4,
  },
  drawerAppSubtitle: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  /* Divider */
  drawerDivider: {
    height: 1,
    backgroundColor: 'rgba(59, 130, 246, 0.3)',
    marginVertical: 12,
  },
  /* Case Construction Logo */
  drawerCaseLogoContainer: {
    alignItems: 'center',
    marginTop: 8,
  },
  drawerCaseLogo: {
    width: 140,
    height: 50,
    tintColor: '#FFFFFF',
    opacity: 0.9,
  },
  /* Legacy styles for compatibility */
  drawerLogo: {
    width: 180,
    height: 60,
    marginBottom: 12,
    tintColor: '#FFFFFF',
  },
  drawerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  drawerTagline: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
});


