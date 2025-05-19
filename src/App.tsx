import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { OnboardingProvider } from './contexts/OnboardingContext';
import HomeScreen from './screens/HomeScreen';

// Import the RootStackParamList from navigation types
import { RootStackParamList } from './navigation/types';

// Create the stack navigator
const Stack = createStackNavigator<RootStackParamList>();

// App content component
const AppContent = () => {
  const { user, isLoading, error } = useAuth();
  
  // Log authentication state for debugging
  useEffect(() => {
    console.log('AppContent - Auth State Changed:', { 
      user: user ? `User exists (${user.uid})` : 'null', 
      isLoading, 
      error: error || 'null' 
    });
  }, [user, isLoading, error]);

  // Show loading state
  if (isLoading) {
    console.log('AppContent - Showing loading state');
    return <div style={{ padding: 20, textAlign: 'center' }}>Loading authentication state...</div>;
  }

  console.log('AppContent - Rendering navigation based on auth state:', user ? 'Authenticated' : 'Not authenticated');
  
  return (
    <NavigationContainer>
      <Stack.Navigator>
        {user ? (
          // User is signed in
          <React.Fragment>
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="Onboarding" 
              component={require('./screens/onboarding/OnboardingScreen').default} 
              options={{ headerShown: false }}
            />
            <Stack.Screen 
              name="ProjectsList" 
              component={require('./screens/ProjectsListScreen').default} 
              options={{ title: 'Your Projects' }}
            />
            <Stack.Screen 
              name="ProjectDetail" 
              component={require('./screens/ProjectDetailScreen').default} 
              options={{ title: 'Project Details' }}
            />
            <Stack.Screen 
              name="Measurements" 
              component={require('./screens/measurement/MeasurementScreen').default} 
              options={{ title: 'Room Measurements' }}
            />
            <Stack.Screen 
              name="TileConfig" 
              component={require('./screens/TileConfigScreen').default} 
              options={{ title: 'Tile Configuration' }}
            />
            <Stack.Screen 
              name="Preview" 
              component={require('./screens/preview/PreviewScreen').default} 
              options={{ title: 'Layout Preview' }}
            />
            <Stack.Screen 
              name="CuttingGuide" 
              component={require('./screens/cuttingguide/CuttingGuideScreen').default} 
              options={{ title: 'Cutting Guide' }}
            />
            <Stack.Screen 
              name="MaterialEstimate" 
              component={require('./screens/materialestimate/MaterialEstimateScreen').default} 
              options={{ title: 'Material Estimate' }}
            />
            {/* Temporarily commented out due to expo-sharing module issues in web
            <Stack.Screen 
              name="Export" 
              component={require('./screens/export/ExportScreen').default} 
              options={{ title: 'Export Project' }}
            /> */}
            <Stack.Screen 
              name="Help" 
              component={require('./screens/HelpScreen').default} 
              options={{ title: 'Help & Support' }}
            />
          </React.Fragment>
        ) : (
          // User is not signed in
          <React.Fragment>
            <Stack.Screen 
              name="Login" 
              component={require('./screens/auth/LoginScreen').default} 
              options={{ title: 'Log In' }}
            />
            <Stack.Screen 
              name="Register" 
              component={require('./screens/auth/RegisterScreen').default} 
              options={{ title: 'Sign Up' }}
            />
            <Stack.Screen 
              name="ForgotPassword" 
              component={require('./screens/auth/ForgotPasswordScreen').default} 
              options={{ title: 'Reset Password' }}
            />
          </React.Fragment>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

// Main App component
const App = () => {
  console.log('Rendering main App component');
  
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <OnboardingProvider>
          <AppContent />
        </OnboardingProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;
