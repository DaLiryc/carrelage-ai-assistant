// @ts-nocheck -- Ignore type errors for now to test functionality

import React from 'react';
import { AppRegistry, Platform } from 'react-native';
import SimpleDiagnosticApp from './SimpleDiagnosticApp';
import './src/utils/web/font-loader';
import { logDebug } from './src/components/shared/SimpleDebug';

// Minimal configuration for production app
if (typeof window !== 'undefined') {
  // Simple performance tracking
  const appLifecycle = {
    startTime: performance.now()
  };
  
  // Log initialization
  console.log('🚀 Application initializing in normal mode');
  logDebug('Application initializing - normal mode');
  
  // Add basic error handling
  window.addEventListener('error', (event) => {
    console.error(`Error: ${event.message}`);
  });
}

// Register the app component
AppRegistry.registerComponent('App', () => props => (
  <SimpleDiagnosticApp {...props} isDebugMode={false} />
));

// Check if we're running in a web environment
if (Platform.OS === 'web') {
  const rootTag = document.getElementById('root') || document.getElementById('app-root');
  AppRegistry.runApplication('App', { rootTag });
} 