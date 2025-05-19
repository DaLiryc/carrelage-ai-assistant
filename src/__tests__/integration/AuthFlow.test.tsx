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

// Mock Firebase Auth
jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
}));

const Stack = createStackNavigator();

const renderWithNavigation = () => {
  return render(
    <NavigationContainer>
      <AuthProvider>
        <Stack.Navigator>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
          <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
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

    const { getByTestId, getByText } = renderWithNavigation();

    // Enter login credentials
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    fireEvent.changeText(emailInput, 'test@example.com');
    fireEvent.changeText(passwordInput, 'password123');

    // Submit login form
    fireEvent.press(getByText('Login'));

    // Verify successful login
    await waitFor(() => {
      expect(signInWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'test@example.com',
        'password123'
      );
    });
  });

  it('should handle successful registration', async () => {
    const mockUser = { uid: 'new-user-uid', email: 'new@example.com' };
    (createUserWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: mockUser });

    const { getByTestId, getByText } = renderWithNavigation();

    // Navigate to registration
    fireEvent.press(getByText('Create Account'));

    // Enter registration details
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    const confirmPasswordInput = getByTestId('confirm-password-input');
    
    fireEvent.changeText(emailInput, 'new@example.com');
    fireEvent.changeText(passwordInput, 'newpassword123');
    fireEvent.changeText(confirmPasswordInput, 'newpassword123');

    // Submit registration form
    fireEvent.press(getByText('Register'));

    // Verify successful registration
    await waitFor(() => {
      expect(createUserWithEmailAndPassword).toHaveBeenCalledWith(
        expect.any(Object),
        'new@example.com',
        'newpassword123'
      );
    });
  });

  it('should handle password reset', async () => {
    const { getByTestId, getByText } = renderWithNavigation();

    // Navigate to forgot password
    fireEvent.press(getByText('Forgot Password?'));

    // Enter email
    const emailInput = getByTestId('email-input');
    fireEvent.changeText(emailInput, 'test@example.com');

    // Submit password reset form
    fireEvent.press(getByText('Reset Password'));

    // Verify password reset email sent
    await waitFor(() => {
      expect(getByText('Password reset email sent')).toBeTruthy();
    });
  });

  it('should handle login errors gracefully', async () => {
    (signInWithEmailAndPassword as jest.Mock).mockRejectedValueOnce(
      new Error('Invalid email or password')
    );

    const { getByTestId, getByText } = renderWithNavigation();

    // Enter invalid credentials
    const emailInput = getByTestId('email-input');
    const passwordInput = getByTestId('password-input');
    fireEvent.changeText(emailInput, 'invalid@example.com');
    fireEvent.changeText(passwordInput, 'wrongpassword');

    // Submit login form
    fireEvent.press(getByText('Login'));

    // Verify error message
    await waitFor(() => {
      expect(getByText('Invalid email or password')).toBeTruthy();
    });
  });

  it('should validate registration form inputs', async () => {
    const { getByTestId, getByText } = renderWithNavigation();

    // Navigate to registration
    fireEvent.press(getByText('Create Account'));

    // Enter invalid email
    const emailInput = getByTestId('email-input');
    fireEvent.changeText(emailInput, 'invalid-email');
    fireEvent.press(getByText('Register'));

    // Verify email validation error
    await waitFor(() => {
      expect(getByText('Please enter a valid email address')).toBeTruthy();
    });

    // Enter mismatched passwords
    const passwordInput = getByTestId('password-input');
    const confirmPasswordInput = getByTestId('confirm-password-input');
    fireEvent.changeText(emailInput, 'valid@example.com');
    fireEvent.changeText(passwordInput, 'password123');
    fireEvent.changeText(confirmPasswordInput, 'differentpassword');
    fireEvent.press(getByText('Register'));

    // Verify password match error
    await waitFor(() => {
      expect(getByText('Passwords do not match')).toBeTruthy();
    });
  });
}); 