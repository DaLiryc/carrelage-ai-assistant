import React, { useState } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { RootStackParamList } from './src/navigation/types';
import ErrorBoundary from './src/components/ErrorBoundary';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import LoginScreen from './src/screens/auth/LoginScreen';
import RegisterScreen from './src/screens/auth/RegisterScreen';
import ForgotPasswordScreen from './src/screens/auth/ForgotPasswordScreen';
import ProjectsListScreen from './src/screens/ProjectsListScreen';
import ProjectDetailScreen from './src/screens/ProjectDetailScreen';
import MeasurementScreen from './src/screens/measurement/MeasurementScreen';
import TileConfigScreen from './src/screens/TileConfigScreen';
import PreviewScreen from './src/screens/preview/PreviewScreen';
import CuttingGuideScreen from './src/screens/preview/CuttingGuideScreen';
import MaterialEstimateScreen from './src/screens/MaterialEstimateScreen';
import ExportScreen from './src/screens/export/ExportScreen';
import HelpScreen from './src/screens/HelpScreen';
import ShareProjectsScreen from './src/screens/ShareProjectsScreen';
import ShareProjectDetailScreen from './src/screens/ShareProjectDetailScreen';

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
              <Stack.Screen name="ProjectsList" component={ProjectsListScreen} />
              <Stack.Screen name="ProjectDetail" component={ProjectDetailScreen} />
              <Stack.Screen name="Measurements" component={MeasurementScreen} />
              <Stack.Screen name="TileConfig" component={TileConfigScreen} />
              <Stack.Screen name="Preview" component={PreviewScreen} />
              <Stack.Screen name="CuttingGuide" component={CuttingGuideScreen} />
              <Stack.Screen name="MaterialEstimate" component={MaterialEstimateScreen} />
              <Stack.Screen name="Export" component={ExportScreen} />
              <Stack.Screen name="Help" component={HelpScreen} />
              <Stack.Screen name="ShareProjects" component={ShareProjectsScreen} />
              <Stack.Screen name="ShareProjectDetail" component={ShareProjectDetailScreen} />
            </>
          ) : (
            // User is not signed in - show auth screens
            <>
              <Stack.Screen name="Login" component={LoginScreen} />
              <Stack.Screen name="Register" component={RegisterScreen} />
              <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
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
      <ErrorBoundary>
        <AuthProvider>
          <AppNavigator />
        </AuthProvider>
      </ErrorBoundary>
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
