/**
 * AuthFlow.test.tsx
 * Integration tests for the authentication flow.
 * Tests cover user registration, login, and password reset functionality.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { AuthProvider } from '../../contexts/AuthContext';
import LoginScreen from '../../screens/auth/LoginScreen';
import RegisterScreen from '../../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../../screens/auth/ForgotPasswordScreen';
import { RootStackParamList } from '../../types/navigation';

// Mock Firebase Auth
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));

const Stack = createStackNavigator<RootStackParamList>();

// Mock navigation
const mockNavigation = {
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
const mockRoute = {
  key: 'test-key',
  name: 'Login' as const,
  params: undefined,
};

const renderWithNavigation = () => {
  return render(
    <NavigationContainer>
      <AuthProvider>
        <Stack.Navigator>
          <Stack.Screen
            name="Login"
            component={() => <LoginScreen navigation={mockNavigation} route={mockRoute} />}
          />
          <Stack.Screen
            name="Register"
            component={() => (
              <RegisterScreen
                navigation={mockNavigation}
                route={{ ...mockRoute, name: 'Register', params: undefined }}
              />
            )}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={() => (
              <ForgotPasswordScreen
                navigation={mockNavigation}
                route={{ ...mockRoute, name: 'ForgotPassword', params: undefined }}
              />
            )}
          />
        </Stack.Navigator>
      </AuthProvider>
    </NavigationContainer>
  );
};

const renderWithProviders = (ui) =>
  render(
    <AuthProvider>
      {ui}
    </AuthProvider>
  );

describe('Authentication Flow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle successful login', async () => {
    const mockUser = { uid: 'test-uid', email: 'test@example.com' };
    (signInWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: mockUser });

    const { getByTestId } = renderWithNavigation();

    // Enter login credentials
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    fireEvent.changeText(emailInput, 'test@example.com');
    fireEvent.changeText(passwordInput, 'password123');

    // Submit login form
    fireEvent.press(getByTestId('login-button'));

    // Verify navigation
    await waitFor(() => {
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Home');
    });
  });

  it('should handle successful registration', async () => {
    const mockUser = { uid: 'new-user-uid', email: 'new@example.com' };
    (createUserWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: mockUser });

    const { getByTestId } = renderWithNavigation();

    // Navigate to registration
    fireEvent.press(getByTestId('create-account-button'));

    // Enter registration details
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    const confirmPasswordInput = getByTestId('confirm-password-input');
    
    fireEvent.changeText(emailInput, 'new@example.com');
    fireEvent.changeText(passwordInput, 'newpassword123');
    fireEvent.changeText(confirmPasswordInput, 'newpassword123');

    // Submit registration form
    fireEvent.press(getByTestId('register-button'));

    // Verify navigation
    await waitFor(() => {
      expect(mockNavigation.navigate).toHaveBeenCalledWith('Login');
    });
  });

  it('should handle password reset', async () => {
    const { getByTestId } = renderWithNavigation();

    // Navigate to forgot password
    fireEvent.press(getByTestId('forgot-password-button'));

    // Enter email
    const emailInput = getByTestId('email-input');
    fireEvent.changeText(emailInput, 'test@example.com');

    // Submit reset form
    fireEvent.press(getByTestId('reset-password-button'));

    // Verify success message
    await waitFor(() => {
      expect(getByTestId('reset-success-message')).toBeTruthy();
    });
  });

  it('should handle login errors gracefully', async () => {
    (signInWithEmailAndPassword as jest.Mock).mockRejectedValueOnce(
      new Error('Invalid email or password')
    );

    const { getByTestId } = renderWithNavigation();

    // Enter invalid credentials
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    fireEvent.changeText(emailInput, 'invalid@example.com');
    fireEvent.changeText(passwordInput, 'wrongpassword');

    // Submit login form
    fireEvent.press(getByTestId('login-button'));

    // Verify error message
    await waitFor(() => {
      expect(getByTestId('login-error-message')).toBeTruthy();
    });
  });

  it('should validate registration form inputs', async () => {
    const { getByTestId } = renderWithNavigation();

    // Navigate to registration
    fireEvent.press(getByTestId('create-account-button'));

    // Enter invalid email
    const emailInput = getByTestId('email-input');
    fireEvent.changeText(emailInput, 'invalid-email');

    // Submit registration form
    fireEvent.press(getByTestId('register-button'));

    // Verify validation error
    await waitFor(() => {
      expect(getByTestId('email-validation-error')).toBeTruthy();
    });
  });
}); 