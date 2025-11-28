/**
 * FieldX Mobile App
 * Main entry point for React Native Expo app
 */

import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StatusBar } from 'expo-status-bar';
import { TouchableOpacity, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SecureStore from 'expo-secure-store';
import LoginScreen from './src/screens/LoginScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import JourneyScreen from './src/screens/JourneyScreen';
import ExpenseScreen from './src/screens/ExpenseScreen';
import JourneyHistoryScreen from './src/screens/JourneyHistoryScreen';
import JourneyDetailScreen from './src/screens/JourneyDetailScreen';
import ExpenseHistoryScreen from './src/screens/ExpenseHistoryScreen';
import ExpenseDetailScreen from './src/screens/ExpenseDetailScreen';
import ExpenseEditScreen from './src/screens/ExpenseEditScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { authAPI } from './src/services/api';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * Main Tab Navigator for authenticated screens
 */
function MainTabNavigator({ navigation, handleLogout }) {

  const handleHome = () => {
    navigation.navigate('Journey');
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Journey') {
            iconName = focused ? 'navigate' : 'navigate-outline';
          } else if (route.name === 'History') {
            iconName = focused ? 'time' : 'time-outline';
          } else if (route.name === 'Expense') {
            iconName = focused ? 'receipt' : 'receipt-outline';
          } else if (route.name === 'ExpenseHistory') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4299E1',
        tabBarInactiveTintColor: 'gray',
        headerStyle: {
          backgroundColor: '#4299E1',
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: '700',
        },
        headerLeft: () => (
          <TouchableOpacity onPress={handleHome} style={{ marginLeft: 15 }}>
            <Ionicons name="home" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        ),
          headerRight: () => (
          <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: 15 }}>
            <TouchableOpacity onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={24} color="#FFFFFF" />
            </TouchableOpacity>
          </View>
        ),
      })}
    >
      <Tab.Screen
        name="Journey"
        component={JourneyScreen}
        options={{
          title: 'Journey Tracking',
        }}
      />
      <Tab.Screen
        name="History"
        component={JourneyHistoryScreen}
        options={{
          title: 'Journey History',
        }}
      />
      <Tab.Screen
        name="Expense"
        component={ExpenseScreen}
        options={{
          title: 'Submit Expense',
        }}
      />
      <Tab.Screen
        name="ExpenseHistory"
        component={ExpenseHistoryScreen}
        options={{
          title: 'Expense History',
        }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: 'My Profile',
        }}
      />
    </Tab.Navigator>
  );
}

/**
 * Main App Component
 */
export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  /**
   * Check authentication status on app start
   */
  useEffect(() => {
    checkAuthStatus();
  }, []);


  /**
   * Check if user is authenticated
   */
  const checkAuthStatus = async () => {
    try {
      const token = await SecureStore.getItemAsync('authToken');
      const userData = await SecureStore.getItemAsync('userData');

      if (token && userData) {
        // Verify token by calling the protected endpoint
        try {
          await authAPI.getProfile();
          setIsAuthenticated(true);
        } catch (err) {
          // Invalid/expired token - cleanup and don't authenticate
          await SecureStore.deleteItemAsync('authToken');
          await SecureStore.deleteItemAsync('userData');
          setIsAuthenticated(false);
        }
      }
    } catch (error) {
      console.error('Error checking auth status:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Handle successful login
   */
  const handleLogin = () => {
    setIsAuthenticated(true);
  };

  /**
   * Handle logout
   */
  const handleLogout = async () => {
    try {
      // Call server logout API to cancel active journeys
      try {
        const response = await authAPI.logout();
        console.log('Server logout response:', response);

        if (response.data && response.data.data && response.data.data.activeJourneysCancelled > 0) {
          console.log(`Server cancelled ${response.data.data.activeJourneysCancelled} active journeys`);
        }
      } catch (serverError) {
        console.error('Server logout error:', serverError);
        // Continue with local logout even if server logout fails
      }

      // Clear local authentication data
      await SecureStore.deleteItemAsync('authToken');
      await SecureStore.deleteItemAsync('userData');
      setIsAuthenticated(false);
    } catch (error) {
      console.error('Error during logout:', error);
      // Still set authenticated to false even if cleanup fails
      setIsAuthenticated(false);
    }
  };

  if (loading) {
    // You could show a loading screen here
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <NavigationContainer key={isAuthenticated ? 'auth' : 'no-auth'}>
        {isAuthenticated ? (
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: '#4299E1',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: '700',
              },
              headerBackTitleVisible: false,
            }}
          >
            <Stack.Screen name="MainTabs" options={{ headerShown: false }}>
              {(props) => <MainTabNavigator {...props} handleLogout={handleLogout} />}
            </Stack.Screen>
            <Stack.Screen
              name="JourneyDetail"
              component={JourneyDetailScreen}
              options={{
                headerShown: false,
                title: 'Journey Details'
              }}
            />
            <Stack.Screen
              name="ExpenseDetail"
              component={ExpenseDetailScreen}
              options={{
                headerShown: false,
                title: 'Expense Details'
              }}
            />
            <Stack.Screen
              name="ExpenseEdit"
              component={ExpenseEditScreen}
              options={{
                headerShown: false,
                title: 'Edit Expense'
              }}
            />
          </Stack.Navigator>
        ) : (
          <Stack.Navigator
            screenOptions={{
              headerStyle: {
                backgroundColor: '#4299E1',
              },
              headerTintColor: '#FFFFFF',
              headerTitleStyle: {
                fontWeight: '700',
              },
            }}
          >
            <Stack.Screen name="Login" options={{ headerShown: false }}>
              {(props) => <LoginScreen {...props} onLoginSuccess={handleLogin} />}
            </Stack.Screen>
            <Stack.Screen
              name="Register"
              component={RegisterScreen}
              options={{
                title: 'Register',
                headerShown: false
              }}
            />
          </Stack.Navigator>
        )}
      </NavigationContainer>
    </GestureHandlerRootView>
  );
}

