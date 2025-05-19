/**
 * Test utilities for the Tile Cutting Guide app.
 * Provides common test setup and utilities for testing components.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '../contexts/AuthContext';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';

// Default theme configuration for tests
const defaultTheme = {
  dark: false,
  colors: {
    primary: '#007AFF',
    background: '#FFFFFF',
    card: '#FFFFFF',
    text: '#000000',
    border: '#E5E5E5',
    notification: '#FF3B30',
  },
};

// Mock navigation
export const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  dispatch: jest.fn(),
  reset: jest.fn(),
  isFocused: jest.fn(() => true),
  canGoBack: jest.fn(() => true),
  getParent: jest.fn(),
  getState: jest.fn(),
  setParams: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
  getId: jest.fn(),
  setOptions: jest.fn(),
  replace: jest.fn(),
  push: jest.fn(),
  pop: jest.fn(),
  popToTop: jest.fn(),
};

// Mock route
export const mockRoute = {
  key: 'test-key',
  name: 'Login' as const,
  params: undefined,
};

// Create a stack navigator for testing
const Stack = createStackNavigator<RootStackParamList>();

// Custom render function that includes all necessary providers
const customRender = (ui: React.ReactElement, options = {}) => {
  return render(
    <NavigationContainer theme={defaultTheme}>
      <AuthProvider>
        <Stack.Navigator>
          <Stack.Screen name="Login" component={() => ui} />
        </Stack.Navigator>
      </AuthProvider>
    </NavigationContainer>,
    options
  );
};

// Re-export everything from @testing-library/react-native
export * from '@testing-library/react-native';

// Override render method
export { customRender as render }; 