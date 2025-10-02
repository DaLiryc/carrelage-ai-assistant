/**
 * Debug Helper Utility
 * 
 * This utility provides functions to help diagnose issues with Firebase authentication
 * and other app functionality.
 */

import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Debug constants
const DEBUG_PREFIX = '[DEBUG]';
const AUTH_DEBUG_KEY = 'debug_auth_info';

/**
 * Log a debug message with a prefix
 */
export const debugLog = (message: string, data?: any): void => {
  if (data) {
    console.log(`${DEBUG_PREFIX} ${message}`, data);
  } else {
    console.log(`${DEBUG_PREFIX} ${message}`);
  }
};

/**
 * Store debug information about authentication
 */
export const storeAuthDebugInfo = async (info: any): Promise<void> => {
  try {
    const existingInfoJson = await AsyncStorage.getItem(AUTH_DEBUG_KEY);
    let debugInfo = existingInfoJson ? JSON.parse(existingInfoJson) : [];
    
    // Add timestamp
    const timestamp = new Date().toISOString();
    debugInfo.push({
      timestamp,
      platform: Platform.OS,
      ...info
    });
    
    // Keep only the last 10 entries
    if (debugInfo.length > 10) {
      debugInfo = debugInfo.slice(debugInfo.length - 10);
    }
    
    await AsyncStorage.setItem(AUTH_DEBUG_KEY, JSON.stringify(debugInfo));
    debugLog('Auth debug info stored');
  } catch (error) {
    console.error('Error storing auth debug info:', error);
  }
};

/**
 * Get stored debug information about authentication
 */
export const getAuthDebugInfo = async (): Promise<any[]> => {
  try {
    const debugInfoJson = await AsyncStorage.getItem(AUTH_DEBUG_KEY);
    return debugInfoJson ? JSON.parse(debugInfoJson) : [];
  } catch (error) {
    console.error('Error getting auth debug info:', error);
    return [];
  }
};

/**
 * Clear stored debug information
 */
export const clearAuthDebugInfo = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AUTH_DEBUG_KEY);
    debugLog('Auth debug info cleared');
  } catch (error) {
    console.error('Error clearing auth debug info:', error);
  }
};

/**
 * Check Firebase configuration
 */
export const checkFirebaseConfig = (): void => {
  try {
    // Check which Firebase config is being used
    const configType = Platform.OS === 'web' ? 'Web' : 'Native';
    debugLog(`Using Firebase ${configType} configuration`);
    
    // Import the appropriate config
    const configModule = Platform.OS === 'web' 
      ? require('../services/firebase/webConfig')
      : require('../services/firebase/config');
    
    // Check if auth is initialized
    if (configModule.auth) {
      debugLog('Firebase auth is initialized');
      
      // Log auth configuration details
      if (configModule.auth.app && configModule.auth.app.options) {
        debugLog('Firebase auth configuration details:', {
          apiKey: configModule.auth.app.options.apiKey ? 'Configured' : 'Missing',
          authDomain: configModule.auth.app.options.authDomain,
          projectId: configModule.auth.app.options.projectId,
          storageBucket: configModule.auth.app.options.storageBucket,
          appId: configModule.auth.app.options.appId ? 'Configured' : 'Missing',
        });
      } else {
        debugLog('Firebase auth app or options not available');
      }
    } else {
      debugLog('Firebase auth is NOT initialized');
    }
    
    // Check if app is initialized
    if (configModule.app) {
      debugLog('Firebase app is initialized');
      
      // Log app details
      debugLog('Firebase app name:', configModule.app.name);
      debugLog('Firebase app options:', {
        apiKey: configModule.app.options.apiKey ? 'Configured' : 'Missing',
        authDomain: configModule.app.options.authDomain,
        projectId: configModule.app.options.projectId,
        storageBucket: configModule.app.options.storageBucket,
        appId: configModule.app.options.appId ? 'Configured' : 'Missing',
      });
    } else {
      debugLog('Firebase app is NOT initialized');
    }
  } catch (error) {
    debugLog('Error checking Firebase config', error);
  }
};

/**
 * Test Firebase anonymous authentication
 */
export const testFirebaseAuth = async (): Promise<void> => {
  try {
    debugLog('Testing Firebase anonymous authentication...');
    
    // Import test utilities
    const { testAnonymousSignIn } = require('./firebase-test');
    
    // Run the test
    const result = await testAnonymousSignIn();
    
    if (result.success) {
      debugLog('Firebase anonymous authentication test passed!', {
        uid: result.user.uid,
        isAnonymous: result.user.isAnonymous,
      });
    } else {
      debugLog('Firebase anonymous authentication test failed!', {
        error: result.error,
      });
    }
  } catch (error) {
    debugLog('Error testing Firebase authentication', error);
  }
};

/**
 * Run all diagnostics
 */
export const runDiagnostics = async (): Promise<void> => {
  try {
    debugLog('Running diagnostics...');
    
    // Log platform info
    logPlatformInfo();
    
    // Check Firebase configuration
    checkFirebaseConfig();
    
    // Test Firebase authentication
    await testFirebaseAuth();
    
    debugLog('Diagnostics completed');
  } catch (error) {
    debugLog('Error running diagnostics', error);
  }
};

/**
 * Log platform information
 */
export const logPlatformInfo = (): void => {
  try {
    debugLog('Platform information:');
    debugLog(`- OS: ${Platform.OS}`);
    
    // Platform.Version is only available on native platforms
    if (Platform.OS === 'ios' || Platform.OS === 'android') {
      // @ts-ignore - Platform.Version exists but TypeScript doesn't recognize it
      debugLog(`- Version: ${Platform.Version}`);
    }
    
    if (Platform.OS === 'web') {
      debugLog(`- User Agent: ${navigator.userAgent}`);
    }
  } catch (error) {
    debugLog('Error logging platform info', error);
  }
};

export default {
  debugLog,
  storeAuthDebugInfo,
  getAuthDebugInfo,
  clearAuthDebugInfo,
  checkFirebaseConfig,
  testFirebaseAuth,
  runDiagnostics
}; 