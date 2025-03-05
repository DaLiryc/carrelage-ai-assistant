// Debug helper utility for web platform

// Function to check if Firebase is properly initialized
export const checkFirebaseInitialization = () => {
  try {
    // Import Firebase configuration
    const { auth, app } = require('../../services/firebase/webConfig');
    
    console.log('Firebase app initialization check:');
    console.log('- Firebase app object exists:', !!app);
    console.log('- Firebase auth object exists:', !!auth);
    
    // Check if auth methods exist
    if (auth) {
      console.log('- Auth methods available:');
      console.log('  - onAuthStateChanged:', typeof auth.onAuthStateChanged === 'function');
      console.log('  - signInWithEmailAndPassword:', typeof auth.signInWithEmailAndPassword === 'function');
      console.log('  - createUserWithEmailAndPassword:', typeof auth.createUserWithEmailAndPassword === 'function');
    }
    
    return {
      isInitialized: !!app && !!auth,
      app,
      auth
    };
  } catch (error) {
    console.error('Error checking Firebase initialization:', error);
    return {
      isInitialized: false,
      error: error.message
    };
  }
};

// Function to check React Navigation setup
export const checkNavigationSetup = () => {
  try {
    const { NavigationContainer } = require('@react-navigation/native');
    const { createStackNavigator } = require('@react-navigation/stack');
    
    console.log('React Navigation check:');
    console.log('- NavigationContainer exists:', !!NavigationContainer);
    console.log('- createStackNavigator exists:', !!createStackNavigator);
    
    return {
      isAvailable: !!NavigationContainer && !!createStackNavigator
    };
  } catch (error) {
    console.error('Error checking React Navigation:', error);
    return {
      isAvailable: false,
      error: error.message
    };
  }
};

// Function to check AsyncStorage
export const checkAsyncStorage = async () => {
  try {
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    
    console.log('AsyncStorage check:');
    console.log('- AsyncStorage exists:', !!AsyncStorage);
    
    if (AsyncStorage) {
      // Try to set and get a test value
      const testKey = '__debug_test_key__';
      const testValue = 'test_value_' + Date.now();
      
      await AsyncStorage.setItem(testKey, testValue);
      const retrievedValue = await AsyncStorage.getItem(testKey);
      const isWorking = retrievedValue === testValue;
      
      console.log('- AsyncStorage setItem/getItem test:', isWorking ? 'PASSED' : 'FAILED');
      console.log('  - Expected:', testValue);
      console.log('  - Actual:', retrievedValue);
      
      // Clean up
      await AsyncStorage.removeItem(testKey);
      
      return {
        isAvailable: true,
        isWorking
      };
    }
    
    return {
      isAvailable: false
    };
  } catch (error) {
    console.error('Error checking AsyncStorage:', error);
    return {
      isAvailable: false,
      error: error.message
    };
  }
};

// Function to check component rendering (simplified version without testing-library)
export const checkComponentRendering = (component) => {
  try {
    const React = require('react');
    
    console.log('Component rendering check:');
    console.log('- Component exists:', !!component);
    
    if (component) {
      // Just check if the component can be created as an element
      const element = React.createElement(component);
      console.log('- Component element created successfully');
      return {
        isRenderable: !!element,
      };
    }
    
    return {
      isRenderable: false
    };
  } catch (error) {
    console.error('Error checking component rendering:', error);
    return {
      isRenderable: false,
      error: error.message
    };
  }
};

// Run all checks
export const runAllChecks = async () => {
  console.log('=== RUNNING DIAGNOSTIC CHECKS ===');
  
  const firebaseCheck = checkFirebaseInitialization();
  const navigationCheck = checkNavigationSetup();
  const asyncStorageCheck = await checkAsyncStorage();
  
  console.log('=== DIAGNOSTIC RESULTS ===');
  console.log('Firebase:', firebaseCheck.isInitialized ? 'OK' : 'FAILED');
  console.log('Navigation:', navigationCheck.isAvailable ? 'OK' : 'FAILED');
  console.log('AsyncStorage:', asyncStorageCheck.isAvailable && asyncStorageCheck.isWorking ? 'OK' : 'FAILED');
  
  return {
    firebase: firebaseCheck,
    navigation: navigationCheck,
    asyncStorage: asyncStorageCheck,
    allPassed: firebaseCheck.isInitialized && 
               navigationCheck.isAvailable && 
               asyncStorageCheck.isAvailable && 
               asyncStorageCheck.isWorking
  };
};

// Export a function to add to window for browser console access
export const exposeDebugHelpers = () => {
  if (typeof window !== 'undefined') {
    window.debugHelpers = {
      checkFirebaseInitialization,
      checkNavigationSetup,
      checkAsyncStorage,
      checkComponentRendering,
      runAllChecks
    };
    console.log('Debug helpers exposed to window.debugHelpers');
  }
};

// Auto-expose debug helpers
exposeDebugHelpers(); 