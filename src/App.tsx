import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { OnboardingProvider } from './contexts/OnboardingContext';
import { ProjectProvider } from './contexts/ProjectContext';
import HomeScreen from './screens/HomeScreen';
import PatternRecommendationsScreen from './screens/patterns/PatternRecommendationsScreen';
import { app } from './services/firebase/webConfig';
import type { FirebaseApp } from 'firebase/app';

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
      <OnboardingProvider>
        {user ? (
          <ProjectProvider>
            <Stack.Navigator>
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
                component={require('./screens/MeasurementsScreen').default} 
                options={{ title: 'Room Measurements' }}
              />
              <Stack.Screen 
                name="PatternRecommendations" 
                component={PatternRecommendationsScreen} 
                options={{ title: 'Pattern Recommendations' }}
              />
              <Stack.Screen 
                name="Preview" 
                component={require('./screens/preview/PreviewScreen').default} 
                options={{ title: 'Layout Preview' }}
              />
              <Stack.Screen 
                name="CuttingGuide" 
                component={require('./screens/preview/CuttingGuideScreen.tsx').default} 
                options={{ title: 'Cutting Guide' }}
              />
              <Stack.Screen 
                name="MaterialEstimate" 
                component={require('./screens/preview/MaterialEstimateScreen.tsx').default} 
                options={{ title: 'Material Estimate' }}
              />
              <Stack.Screen 
                name="Help" 
                component={require('./screens/HelpScreen').default} 
                options={{ title: 'Help & Support' }}
              />
            </Stack.Navigator>
          </ProjectProvider>
        ) : (
          <Stack.Navigator>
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
          </Stack.Navigator>
        )}
      </OnboardingProvider>
    </NavigationContainer>
  );
};

// Main App component
const App = () => {
  console.log('Rendering main App component');
  
  // Ensure Firebase is initialized
  useEffect(() => {
    if (!(app as FirebaseApp)) {
      console.error('Firebase app not initialized');
    }
  }, []);
  
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;
