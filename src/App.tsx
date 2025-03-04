import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Simple HomeScreen component
export const HomeScreen = () => {
  console.log('Rendering HomeScreen component');
  return (
    <div style={{ padding: 20 }}>
      <h1>Carrelage AI Assistant</h1>
      <p>Welcome to the Carrelage AI Assistant!</p>
    </div>
  );
};

// Define the root stack parameter list
export type RootStackParamList = {
  Home: undefined;
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
};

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
          <>
            {console.log('AppContent - Rendering HomeScreen for authenticated user')}
            <Stack.Screen name="Home" component={HomeScreen} />
          </>
        ) : (
          // User is not signed in
          <>
            {console.log('AppContent - Rendering auth screens for unauthenticated user')}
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
          </>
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
        <AppContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
};

export default App;
