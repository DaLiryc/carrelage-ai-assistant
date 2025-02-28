// @ts-nocheck -- Ignore type errors for now to test functionality

import React from 'react';
import { AppRegistry, Platform } from 'react-native';
import SimpleDiagnosticApp from './SimpleDiagnosticApp'; // Use diagnostic app for troubleshooting
// import App from './DiagnosticApp'; // Use alternative diagnostic app
import { name as appName } from './app.json';
import './src/utils/web/font-loader';
import { logDebug } from './src/components/shared/SimpleDebug';

// Create a global error handler for uncaught exceptions
if (typeof window !== 'undefined') {
  // Track app lifecycle and performance
  const appLifecycle = {
    startTime: performance.now(),
    mountAttempts: 0,
    errors: [],
    renderStart: null,
    renderComplete: null
  };

  // Log debug mode activation
  console.log('🔍 Debug mode activated - using diagnostic app components');
  logDebug('Debug mode activated');
}

// Register the app component
AppRegistry.registerComponent('App', () => props => (
  <SimpleDiagnosticApp {...props} isDebugMode={true} />
));

// Check if we're running in a web environment
if (Platform.OS === 'web') {
  const rootTag = document.getElementById('root') || document.getElementById('app-root');
  AppRegistry.runApplication('App', { rootTag });
} 