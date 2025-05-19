/**
 * Test utilities for the Tile Cutting Guide app.
 * Provides common test setup and utilities for testing components.
 */
import React from 'react';
import { render } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '../contexts/AuthContext';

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

// Custom render function that includes all necessary providers
const customRender = (ui: React.ReactElement, options = {}) => {
  return render(
    <NavigationContainer theme={defaultTheme}>
      <AuthProvider>
        {ui}
      </AuthProvider>
    </NavigationContainer>,
    options
  );
};

// Re-export everything from @testing-library/react-native
export * from '@testing-library/react-native';

// Override render method
export { customRender as render }; 