import React, { createContext, useState, useEffect, useContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';

// Interface for user data - matches the one in the real AuthContext
export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  lastLoginAt: string;
}

// Props for the auth context - matches the real AuthContext
interface MockAuthContextProps {
  user: UserData | null;
  isLoading: boolean;
  error: string | null;
  signInAnonymously: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  convertAnonymous: (email: string, password: string, displayName: string) => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
}

// Local storage keys
const USER_STORAGE_KEY = 'mock_auth_user';

// Create the mock auth context
const MockAuthContext = createContext<MockAuthContextProps | undefined>(undefined);

// Hook to use the mock auth context
export const useMockAuth = () => {
  const context = useContext(MockAuthContext);
  if (!context) {
    throw new Error('useMockAuth must be used within a MockAuthProvider');
  }
  return context;
};

// Mock auth provider component
export const MockAuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const loadUser = async () => {
      try {
        // Check for stored user
        const userJson = await AsyncStorage.getItem(USER_STORAGE_KEY);
        if (userJson) {
          setUser(JSON.parse(userJson));
        }
      } catch (err) {
        console.error('Error loading mock user:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadUser();
  }, []);

  // Sign in anonymously
  const signInAnonymously = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Create anonymous user
      const anonUser: UserData = {
        uid: uuidv4(),
        email: null,
        displayName: 'Guest User',
        isAnonymous: true,
        lastLoginAt: new Date().toISOString(),
      };
      
      // Save user to storage
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(anonUser));
      setUser(anonUser);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to sign in anonymously';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate successful login for any credentials in mock mode
      const mockUser: UserData = {
        uid: uuidv4(),
        email: email,
        displayName: email.split('@')[0], // Use part of email as display name
        isAnonymous: false,
        lastLoginAt: new Date().toISOString(),
      };
      
      // Save user to storage
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(mockUser));
      setUser(mockUser);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to sign in';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign up with email, password, and display name
  const signUp = async (email: string, password: string, displayName: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Create new mock user
      const newUser: UserData = {
        uid: uuidv4(),
        email: email,
        displayName: displayName,
        isAnonymous: false,
        lastLoginAt: new Date().toISOString(),
      };
      
      // Save user to storage
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to create account';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Sign out
  const logout = async (): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Remove user from storage
      await AsyncStorage.removeItem(USER_STORAGE_KEY);
      setUser(null);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to log out';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Convert anonymous account to permanent
  const convertAnonymous = async (email: string, password: string, displayName: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      if (!user.isAnonymous) {
        throw new Error('Current user is not anonymous');
      }
      
      // Convert mock user to regular account
      const convertedUser: UserData = {
        ...user,
        email: email,
        displayName: displayName,
        isAnonymous: false,
        lastLoginAt: new Date().toISOString(),
      };
      
      // Save converted user to storage
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(convertedUser));
      setUser(convertedUser);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to convert account';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Update display name
  const updateDisplayName = async (displayName: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      if (!user) {
        throw new Error('No authenticated user');
      }
      
      // Update mock user
      const updatedUser: UserData = {
        ...user,
        displayName: displayName,
        lastLoginAt: new Date().toISOString(),
      };
      
      // Save updated user to storage
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(updatedUser));
      setUser(updatedUser);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to update display name';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Send password reset email (mock implementation)
  const resetPassword = async (email: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // In mock mode, just pretend we sent the email
      console.log(`[MOCK] Password reset email sent to: ${email}`);
      
      // Simulate a slight delay
      await new Promise(resolve => setTimeout(resolve, 500));
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to send password reset email';
      setError(errorMsg);
      throw new Error(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  // Provide the mock auth context
  return (
    <MockAuthContext.Provider
      value={{
        user,
        isLoading,
        error,
        signInAnonymously,
        signIn,
        signUp,
        logout,
        convertAnonymous,
        updateDisplayName,
        resetPassword
      }}
    >
      {children}
    </MockAuthContext.Provider>
  );
}; 