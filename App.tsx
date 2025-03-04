import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { RootStackParamList } from './src/navigation/types';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';

// Import debug components
import DebugPanel from './src/components/debug/DebugPanel';

// Create stack navigator
const Stack = createNativeStackNavigator<RootStackParamList>();

// Navigation component that handles auth state
const AppNavigator = () => {
  const { user, isLoading } = useAuth();
  const [showDebugPanel, setShowDebugPanel] = useState(__DEV__);

  // Show a loading indicator while checking auth state
  if (isLoading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading authentication state...</Text>
        {__DEV__ && (
          <TouchableOpacity 
            style={styles.debugButton}
            onPress={() => setShowDebugPanel(!showDebugPanel)}
          >
            <Text style={styles.debugButtonText}>Toggle Debug Panel</Text>
          </TouchableOpacity>
        )}
        {showDebugPanel && <DebugPanel onClose={() => setShowDebugPanel(false)} />}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {user ? (
            // User is signed in - show app screens
            <>
              <Stack.Screen name="Home" component={HomeScreen} />
              {/* Add other app screens here as they are implemented */}
            </>
          ) : (
            // User is not signed in - show auth screens
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              {/* Add Register and ForgotPassword screens here when implemented */}
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
      
      {__DEV__ && (
        <TouchableOpacity 
          style={styles.debugButton}
          onPress={() => setShowDebugPanel(!showDebugPanel)}
        >
          <Text style={styles.debugButtonText}>
            {showDebugPanel ? 'Hide Debug' : 'Show Debug'}
          </Text>
        </TouchableOpacity>
      )}
      
      {showDebugPanel && <DebugPanel onClose={() => setShowDebugPanel(false)} />}
    </View>
  );
};

// Root App component
const App = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppNavigator />
      </AuthProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    padding: 20,
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
  },
  debugButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
    zIndex: 9998,
  },
  debugButtonText: {
    color: '#fff',
    fontSize: 12,
  },
});

export default App;
