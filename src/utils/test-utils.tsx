/**
 * Test utilities for the Tile Cutting Guide app.
 * Provides common test setup and utilities for testing components.
 */
import React from 'react';
import { render as rtlRender } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from '../contexts/AuthContext';
import { ProjectProvider } from '../contexts/ProjectContext';
import { createStackNavigator } from '@react-navigation/stack';
import { RootStackParamList } from '../types/navigation';
import { Platform } from 'react-native';

// Mock React Native Web's View context
jest.mock('react-native-web/dist/cjs/exports/View/index.js', () => {
  const View = require('react-native/Libraries/Components/View/View');
  return View;
});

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

// Helper function to wait for animations to complete
export const waitForAnimations = () => new Promise(resolve => setTimeout(resolve, 0));

// Helper function to simulate touch events
export const simulateTouch = (element: HTMLElement) => {
  if (Platform.OS === 'web') {
    element.dispatchEvent(new TouchEvent('touchstart', { bubbles: true }));
    element.dispatchEvent(new TouchEvent('touchend', { bubbles: true }));
  }
};

// Helper function to simulate scroll events
export const simulateScroll = (element: HTMLElement, scrollTop: number) => {
  if (Platform.OS === 'web') {
    Object.defineProperty(element, 'scrollTop', { value: scrollTop });
    element.dispatchEvent(new Event('scroll', { bubbles: true }));
  }
};

// Helper function to simulate resize events
export const simulateResize = (width: number, height: number) => {
  if (Platform.OS === 'web') {
    Object.defineProperty(window, 'innerWidth', { value: width });
    Object.defineProperty(window, 'innerHeight', { value: height });
    window.dispatchEvent(new Event('resize'));
  }
};

// Custom render function that includes all necessary providers
const customRender = (ui: React.ReactElement, options = {}) => {
  const rendered = rtlRender(
    <NavigationContainer theme={defaultTheme}>
      <AuthProvider>
        <ProjectProvider>
          {ui}
        </ProjectProvider>
      </AuthProvider>
    </NavigationContainer>,
    options
  );

  return {
    ...rendered,
    // Add helper functions to the rendered result
    simulateTouch: (testId: string) => {
      const element = rendered.getByTestId(testId);
      if (element) {
        simulateTouch(element as unknown as HTMLElement);
      }
    },
    simulateScroll: (testId: string, scrollTop: number) => {
      const element = rendered.getByTestId(testId);
      if (element) {
        simulateScroll(element as unknown as HTMLElement, scrollTop);
      }
    },
    waitForAnimations,
  };
};

// Re-export everything from @testing-library/react-native
export * from '@testing-library/react-native';

// Override render method
export { customRender as render }; 