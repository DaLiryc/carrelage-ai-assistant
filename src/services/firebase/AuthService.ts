import { Platform } from 'react-native';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInAnonymously,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  linkWithCredential,
  EmailAuthProvider,
  User,
  UserCredential,
  AuthCredential,
  Auth
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Auth storage keys
const USER_DATA_KEY = 'carrelage_user_data';

// Interface for user data
export interface UserData {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAnonymous: boolean;
  lastLoginAt: string;
}

// Use platform-specific Firebase auth
let auth: Auth;
if (Platform.OS === 'web') {
  // Use web-specific auth
  const { auth: webAuth } = require('./webConfig');
  auth = webAuth;
} else {
  // Use React Native specific auth
  const { auth: nativeAuth } = require('./config');
  auth = nativeAuth;
}

// Convert Firebase User to UserData
export const userToUserData = (firebaseUser: any): UserData => {
  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
    isAnonymous: firebaseUser.isAnonymous,
    lastLoginAt: new Date().toISOString(),
  };
};

// Get the current user data from local storage
export const getCurrentUser = async (): Promise<UserData | null> => {
  try {
    const userJson = await AsyncStorage.getItem(USER_DATA_KEY);
    
    if (userJson) {
      return JSON.parse(userJson) as UserData;
    }
    
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
};

// Sign in anonymously
export const signInAnonymousUser = async (customAuth?: Auth): Promise<UserData> => {
  try {
    // Use provided auth or default auth
    const authInstance = customAuth || auth;
    
    console.log('Attempting anonymous sign-in with auth:', authInstance ? 'Auth object exists' : 'Auth object is undefined');
    
    if (!authInstance) {
      console.error('Firebase auth is not initialized');
      throw new Error('Firebase auth is not initialized');
    }
    
    // Check if Firebase app is properly configured
    if (!authInstance.app) {
      console.error('Firebase app is not properly initialized');
      throw new Error('Firebase app is not properly initialized');
    }
    
    // Log the configuration being used
    console.log('Using Firebase configuration with project ID:', authInstance.app.options.projectId);
    console.log('Auth domain:', authInstance.app.options.authDomain);
    console.log('Storage bucket:', authInstance.app.options.storageBucket);
    console.log('App ID:', authInstance.app.options.appId ? 'Configured' : 'Missing');
    
    // Attempt anonymous sign-in
    const userCredential = await signInAnonymously(authInstance);
    console.log('Anonymous sign-in successful, user:', userCredential.user.uid);
    
    const userData = userToUserData(userCredential.user);
    
    // Cache user data
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    console.log('User data cached successfully');
    
    return userData;
  } catch (error: any) {
    console.error('Error signing in anonymously:', error.code, error.message);
    
    // Provide more specific error messages based on Firebase error codes
    if (error.code === 'auth/operation-not-allowed') {
      throw new Error('Anonymous authentication is not enabled in Firebase console');
    } else if (error.code === 'auth/configuration-not-found') {
      console.error('Firebase configuration error details:', {
        authExists: !!authInstance,
        appExists: authInstance ? !!authInstance.app : false,
        projectId: authInstance && authInstance.app ? authInstance.app.options.projectId : 'unknown',
        authDomain: authInstance && authInstance.app ? authInstance.app.options.authDomain : 'unknown',
        storageBucket: authInstance && authInstance.app ? authInstance.app.options.storageBucket : 'unknown',
        appId: authInstance && authInstance.app ? (authInstance.app.options.appId ? 'Configured' : 'Missing') : 'unknown'
      });
      
      // Try to reinitialize Firebase if configuration is missing
      try {
        console.log('Attempting to reinitialize Firebase...');
        if (Platform.OS === 'web') {
          const { auth: webAuth } = require('./webConfig');
          auth = webAuth;
        } else {
          const { auth: nativeAuth } = require('./config');
          auth = nativeAuth;
        }
        
        if (auth) {
          console.log('Firebase reinitialized successfully, retrying anonymous sign-in...');
          const userCredential = await signInAnonymously(auth);
          const userData = userToUserData(userCredential.user);
          await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
          return userData;
        }
      } catch (reinitError) {
        console.error('Failed to reinitialize Firebase:', reinitError);
      }
      
      throw new Error('Firebase configuration is invalid or missing. Please check your Firebase setup.');
    } else if (error.code === 'auth/network-request-failed') {
      throw new Error('Network error. Please check your internet connection');
    } else if (error.code === 'auth/too-many-requests') {
      throw new Error('Too many sign-in attempts. Please try again later');
    } else {
      throw new Error(error.message || 'Failed to sign in anonymously');
    }
  }
};

// Sign in with email and password
export const signInWithEmail = async (email: string, password: string): Promise<UserData> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const userData = userToUserData(userCredential.user);
    
    // Cache user data
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    
    return userData;
  } catch (error: any) {
    console.error('Error signing in with email:', error);
    throw new Error(error.message || 'Failed to sign in');
  }
};

// Create a new user with email, password and displayName
export const createUserWithEmail = async (
  email: string,
  password: string,
  displayName: string
): Promise<UserData> => {
  try {
    // Create account
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update profile with display name
    await updateProfile(userCredential.user, { displayName });
    
    // Create user data
    const userData = userToUserData({
      ...userCredential.user,
      displayName, // Make sure display name is included
    });
    
    // Cache user data
    await AsyncStorage.setItem('user', JSON.stringify(userData));
    
    return userData;
  } catch (error: any) {
    console.error('Error creating user:', error);
    throw new Error(error.message || 'Failed to create account');
  }
};

// Convert anonymous account to permanent account
export const convertAnonymousAccount = async (
  email: string,
  password: string,
  displayName: string
): Promise<UserData | null> => {
  try {
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      throw new Error('No authenticated user');
    }
    
    if (!currentUser.isAnonymous) {
      throw new Error('Current user is not anonymous');
    }
    
    // Create email credential
    const emailCredential = EmailAuthProvider.credential(email, password);
    
    // Link anonymous account with credential
    const userCredential = await linkWithCredential(currentUser, emailCredential);
    
    // Update profile with display name
    if (Platform.OS === 'web') {
      await updateProfile(userCredential.user, { displayName });
    } else {
      // For React Native
      await userCredential.user.updateProfile({ displayName });
    }
    
    // Create user data
    const userData = userToUserData({
      ...userCredential.user,
      displayName, // Make sure display name is included
    });
    
    // Cache user data
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    
    return userData;
  } catch (error: any) {
    console.error('Error converting anonymous account:', error);
    throw new Error(error.message || 'Failed to convert account');
  }
};

// Update user display name
export const updateUserDisplayName = async (displayName: string): Promise<UserData | null> => {
  try {
    const currentUser = auth.currentUser;
    
    if (!currentUser) {
      throw new Error('No authenticated user');
    }
    
    // Update profile with display name
    if (Platform.OS === 'web') {
      await updateProfile(currentUser, { displayName });
    } else {
      // For React Native
      await currentUser.updateProfile({ displayName });
    }
    
    // Create user data
    const userData = userToUserData({
      ...currentUser,
      displayName, // Make sure display name is included
    });
    
    // Cache user data
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    
    return userData;
  } catch (error: any) {
    console.error('Error updating display name:', error);
    throw new Error(error.message || 'Failed to update display name');
  }
};

// Sign out user
export const signOutUser = async (): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      const { signOut } = await import('firebase/auth');
      await signOut(auth);
    } else {
      // For React Native
      await auth.signOut();
    }
    
    // Clear cached user data
    await AsyncStorage.removeItem('user');
  } catch (error: any) {
    console.error('Error signing out:', error);
    throw new Error(error.message || 'Failed to sign out');
  }
};

// Send password reset email
export const sendPasswordReset = async (email: string): Promise<void> => {
  try {
    if (Platform.OS === 'web') {
      const { sendPasswordResetEmail } = await import('firebase/auth');
      await sendPasswordResetEmail(auth, email);
    } else {
      // For React Native
      await auth.sendPasswordResetEmail(email);
    }
  } catch (error: any) {
    console.error('Error sending password reset:', error);
    throw new Error(error.message || 'Failed to send password reset email');
  }
}; 