import React, { createContext, useState, useEffect, useContext } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User, Auth } from 'firebase/auth';

// Import debug helper
import { debugLog, storeAuthDebugInfo, runDiagnostics } from '../utils/DebugHelper';

// Import Firebase configuration based on platform
let auth: Auth | undefined;
try {
  if (Platform.OS === 'web') {
    // Use web-specific imports
    debugLog('Initializing web auth configuration');
    const { auth: webAuth } = require('../services/firebase/webConfig');
    auth = webAuth;
    
    if (!auth) {
      debugLog('Web auth configuration failed - auth object is undefined');
      throw new Error('Web auth configuration failed');
    }
    
    debugLog('Web auth configuration initialized successfully');
  } else {
    // Use React Native specific imports
    debugLog('Initializing native auth configuration');
    const { auth: nativeAuth } = require('../services/firebase/config');
    auth = nativeAuth;
    
    if (!auth) {
      debugLog('Native auth configuration failed - auth object is undefined');
      throw new Error('Native auth configuration failed');
    }
    
    debugLog('Native auth configuration initialized successfully');
  }
  
  // Verify auth configuration
  if (auth && auth.app) {
    debugLog('Auth configuration verified with project ID:', auth.app.options.projectId);
  } else {
    debugLog('Auth configuration verification failed - app object is missing');
    throw new Error('Auth configuration verification failed');
  }
} catch (error) {
  console.error('Error initializing auth:', error);
  debugLog('Error initializing auth', error);
  
  // Try to reinitialize with hardcoded config as a fallback
  try {
    debugLog('Attempting to initialize Firebase with hardcoded config as fallback');
    const { testFirebaseInit } = require('../utils/firebase-test');
    const { auth: fallbackAuth } = testFirebaseInit();
    
    if (fallbackAuth) {
      debugLog('Fallback Firebase initialization successful');
      auth = fallbackAuth;
    } else {
      debugLog('Fallback Firebase initialization failed');
    }
  } catch (fallbackError) {
    debugLog('Fallback Firebase initialization error', fallbackError);
  }
}

// Auth service
import * as AuthService from '../services/firebase/AuthService';

// Auth storage key
const USER_DATA_KEY = 'carrelage_user_data';

// Interface for user data
export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  lastLoginAt: string;
}

// Props for the auth context
interface AuthContextProps {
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

// Create the auth context
const AuthContext = createContext<AuthContextProps | undefined>(undefined);

// Hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    console.error('useAuth called outside of AuthProvider');
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// Auth provider component
export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  debugLog('AuthProvider initialized with state:', { user, isLoading, error });

  // Run diagnostics on mount
  useEffect(() => {
    runDiagnostics().catch(error => {
      debugLog('Error running diagnostics', error);
    });
  }, []);

  // Initialize auth state listener
  useEffect(() => {
    debugLog('Setting up auth state listener');
    
    // Check for cached user first
    const checkForCachedUser = async () => {
      try {
        debugLog('Checking for cached user');
        const cachedUserJson = await AsyncStorage.getItem(USER_DATA_KEY);
        if (cachedUserJson) {
          debugLog('Found cached user:', cachedUserJson);
          setUser(JSON.parse(cachedUserJson));
        } else {
          debugLog('No cached user found');
        }
      } catch (error: unknown) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('Error checking for cached user:', errorMessage);
        debugLog('Error checking for cached user', errorMessage);
      }
    };

    checkForCachedUser();

    // Set up Firebase auth state listener
    debugLog('Setting up Firebase auth state listener');
    
    if (!auth) {
      console.error('Auth object is undefined, cannot set up listener');
      debugLog('Auth object is undefined, cannot set up listener');
      setError('Authentication service is not available');
      setIsLoading(false);
      return;
    }
    
    try {
      const unsubscribe = auth.onAuthStateChanged(
        (firebaseUser: User | null) => {
          debugLog('Auth state changed, user:', firebaseUser ? `exists (${firebaseUser.uid})` : 'null');
          setIsLoading(true);

          if (firebaseUser) {
            // Convert Firebase user to our UserData format
            const userData = AuthService.userToUserData(firebaseUser);
            debugLog('Setting user data:', userData);
            setUser(userData);
            
            // Store debug info
            storeAuthDebugInfo({
              event: 'auth_state_changed',
              user: {
                uid: userData.uid,
                isAnonymous: userData.isAnonymous,
                hasEmail: !!userData.email
              }
            });
            
            // Cache the user data
            AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData))
              .then(() => debugLog('User data cached successfully'))
              .catch((error: unknown) => {
                const errorMessage = error instanceof Error ? error.message : String(error);
                console.error('Error caching user data:', errorMessage);
                debugLog('Error caching user data', errorMessage);
              });
          } else {
            debugLog('No user, clearing user state');
            setUser(null);
            
            // Store debug info
            storeAuthDebugInfo({
              event: 'auth_state_changed',
              user: null
            });
            
            AsyncStorage.removeItem(USER_DATA_KEY)
              .then(() => debugLog('Cached user removed'))
              .catch((error: unknown) => {
                const errorMessage = error instanceof Error ? error.message : String(error);
                console.error('Error removing cached user:', errorMessage);
                debugLog('Error removing cached user', errorMessage);
              });
          }
          
          debugLog('Setting isLoading to false');
          setIsLoading(false);
        }
      );

      // Clean up the listener on unmount
      return () => {
        debugLog('Cleaning up auth state listener');
        unsubscribe();
      };
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Error setting up auth state listener:', errorMessage);
      debugLog('Error setting up auth state listener', errorMessage);
      setError(errorMessage);
      setIsLoading(false);
    }
  }, []);

  // Sign in anonymously
  const signInAnonymously = async () => {
    try {
      debugLog('Attempting anonymous sign in');
      setIsLoading(true);
      setError(null);
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_anonymous_attempt'
      });
      
      // Check if auth is available
      if (!auth) {
        debugLog('Auth object is undefined, attempting to reinitialize');
        
        // Try to reinitialize Firebase
        const { testFirebaseInit } = require('../utils/firebase-test');
        const { success, auth: testAuth, error: testError } = testFirebaseInit();
        
        if (!success || !testAuth) {
          throw new Error(`Firebase initialization failed: ${testError?.message || 'Unknown error'}`);
        }
        
        // Use the test auth instance
        debugLog('Using test auth instance for anonymous sign-in');
        await AuthService.signInAnonymousUser(testAuth);
      } else {
        // Use the regular auth instance
        await AuthService.signInAnonymousUser(auth);
      }
      
      debugLog('Anonymous sign in successful');
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_anonymous_success'
      });
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Anonymous sign in error:', errorMessage);
      debugLog('Anonymous sign in error', { message: errorMessage, code: error.code });
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_anonymous_error',
        error: {
          message: errorMessage,
          code: error.code
        }
      });
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign in with email and password
  const signIn = async (email: string, password: string) => {
    try {
      debugLog('Attempting sign in with email:', email);
      setIsLoading(true);
      setError(null);
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_email_attempt',
        email
      });
      
      await AuthService.signInWithEmail(email, password);
      debugLog('Sign in successful');
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_email_success',
        email
      });
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Sign in error:', errorMessage);
      debugLog('Sign in error', { message: errorMessage, code: error.code });
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_in_email_error',
        email,
        error: {
          message: errorMessage,
          code: error.code
        }
      });
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Sign up with email and password
  const signUp = async (email: string, password: string, displayName: string) => {
    try {
      debugLog('Attempting sign up with email:', email);
      setIsLoading(true);
      setError(null);
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_up_attempt',
        email
      });
      
      await AuthService.createUserWithEmail(email, password, displayName);
      debugLog('Sign up successful');
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_up_success',
        email
      });
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Sign up error:', errorMessage);
      debugLog('Sign up error', { message: errorMessage, code: error.code });
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'sign_up_error',
        email,
        error: {
          message: errorMessage,
          code: error.code
        }
      });
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Logout
  const logout = async () => {
    try {
      debugLog('Attempting logout');
      setIsLoading(true);
      setError(null);
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'logout_attempt'
      });
      
      await AuthService.signOutUser();
      debugLog('Logout successful');
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'logout_success'
      });
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Logout error:', errorMessage);
      debugLog('Logout error', { message: errorMessage, code: error.code });
      
      // Store debug info
      storeAuthDebugInfo({
        event: 'logout_error',
        error: {
          message: errorMessage,
          code: error.code
        }
      });
      
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Convert anonymous account to permanent
  const convertAnonymous = async (email: string, password: string, displayName: string) => {
    try {
      console.log('Attempting to convert anonymous account to permanent');
      setIsLoading(true);
      setError(null);
      await AuthService.convertAnonymousAccount(email, password, displayName);
      console.log('Anonymous account conversion successful');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Anonymous account conversion error:', errorMessage);
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Update display name
  const updateDisplayName = async (displayName: string) => {
    try {
      console.log('Attempting to update display name to:', displayName);
      setIsLoading(true);
      setError(null);
      await AuthService.updateUserDisplayName(displayName);
      console.log('Display name update successful');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Display name update error:', errorMessage);
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Reset password
  const resetPassword = async (email: string) => {
    try {
      console.log('Attempting to send password reset email to:', email);
      setIsLoading(true);
      setError(null);
      await AuthService.sendPasswordReset(email);
      console.log('Password reset email sent successfully');
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('Password reset error:', errorMessage);
      setError(errorMessage);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  // Auth context value
  const value = {
    user,
    isLoading,
    error,
    signInAnonymously,
    signIn,
    signUp,
    logout,
    convertAnonymous,
    updateDisplayName,
    resetPassword,
  };

  console.log('Rendering AuthProvider with value:', { 
    user: user ? `User exists (${user.uid})` : 'null', 
    isLoading, 
    error: error || 'null' 
  });

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 