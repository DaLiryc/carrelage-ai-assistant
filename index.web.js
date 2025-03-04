// @ts-nocheck -- Ignore type errors for now to test functionality

import React from 'react';
import { AppRegistry, Platform, View, Text } from 'react-native';
import App from './src/App';
import './src/utils/web/font-loader';
import './src/utils/web/debug-helper';

// Minimal configuration for production app
if (typeof window !== 'undefined') {
  // Simple performance tracking
  const appLifecycle = {
    startTime: performance.now()
  };
  
  // Log initialization
  console.log('🚀 Application initializing in normal mode');
  
  // Add basic error handling
  window.addEventListener('error', (event) => {
    console.error(`Error: ${event.message}`);
  });
  
  // Add unhandled promise rejection handling
  window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled Promise Rejection:', event.reason);
  });
  
  // Add a global variable to track app state
  window.appState = {
    initialized: false,
    mounted: false,
    authLoaded: false,
    error: null
  };
}

// Create a fallback component in case the main app fails to load
const FallbackComponent = () => (
  <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#f0f0f0' }}>
    <Text style={{ fontSize: 18, color: 'red' }}>App failed to load properly. Check console for errors.</Text>
  </View>
);

// Register the app component
AppRegistry.registerComponent('App', () => {
  try {
    console.log('Registering App component');
    window.appState.initialized = true;
    return App;
  } catch (error) {
    console.error('Error registering App component:', error);
    window.appState.error = error.message;
    return FallbackComponent;
  }
});

// Check if we're running in a web environment
if (Platform.OS === 'web') {
  try {
    console.log('Running in web environment, mounting app');
    const rootTag = document.getElementById('root') || document.getElementById('app-root');
    
    if (!rootTag) {
      console.error('Root element not found in the DOM');
      window.appState.error = 'Root element not found in the DOM';
    } else {
      console.log('Root element found, running application');
      AppRegistry.runApplication('App', { rootTag });
      window.appState.mounted = true;
      console.log('Application mounted successfully');
      
      // Run diagnostic checks after a short delay
      setTimeout(() => {
        if (window.debugHelpers && typeof window.debugHelpers.runAllChecks === 'function') {
          console.log('Running diagnostic checks...');
          window.debugHelpers.runAllChecks().then(results => {
            console.log('Diagnostic check results:', results);
          });
        } else {
          console.warn('Debug helpers not available');
        }
      }, 2000);
    }
  } catch (error) {
    console.error('Error mounting app:', error);
    window.appState.error = error.message;
    // Try to render fallback directly
    const rootTag = document.getElementById('root') || document.getElementById('app-root');
    if (rootTag) {
      rootTag.innerHTML = '<div style="color: red; padding: 20px;">Failed to mount React application. See console for details.</div>';
    }
  }
}
