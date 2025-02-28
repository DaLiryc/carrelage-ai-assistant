import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import './src/utils/web/font-loader';
import { logDebug } from './src/components/shared/SimpleDebug';

// Create a global error handler for uncaught exceptions
if (typeof window !== 'undefined') {
  const originalConsoleError = console.error;
  console.error = (...args) => {
    // Log to our debug panel
    if (args[0] && typeof args[0] === 'string') {
      logDebug(args[0]);
    } else {
      logDebug(args.map(arg => String(arg)).join(' '));
    }
    // Call the original console.error
    originalConsoleError.apply(console, args);
  };

  // Add global error handler
  window.addEventListener('error', (event) => {
    logDebug(`Uncaught error: ${event.message}`);
    // Create error display div if it doesn't exist
    if (!document.getElementById('error-display')) {
      const errorDisplay = document.createElement('div');
      errorDisplay.id = 'error-display';
      errorDisplay.style.cssText = 'display:none; position:fixed; bottom:0; left:0; right:0; background:rgba(0,0,0,0.85); color:white; padding:10px; font-family:monospace; max-height:30vh; overflow:auto; z-index:9999;';
      document.body.appendChild(errorDisplay);
    }
  });

  // Add performance monitoring
  window.addEventListener('load', () => {
    logDebug(`Page loaded in ${performance.now().toFixed(2)}ms`);
    
    // Monitor for layout shifts
    let cumulativeLayoutShift = 0;
    new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        if (!entry.hadRecentInput) {
          cumulativeLayoutShift += entry.value;
          if (entry.value > 0.05) {
            logDebug(`Layout shift detected: ${entry.value.toFixed(3)}`);
          }
        }
      }
    }).observe({type: 'layout-shift', buffered: true});
    
    // Monitor for long tasks
    new PerformanceObserver((entryList) => {
      for (const entry of entryList.getEntries()) {
        if (entry.duration > 100) {
          logDebug(`Long task detected: ${entry.duration.toFixed(2)}ms`);
        }
      }
    }).observe({type: 'longtask', buffered: true});
  });
}

// Log app initialization
logDebug('Web application initializing');

// Register the main application component
AppRegistry.registerComponent(appName, () => App);

// Initialize the app on the web
AppRegistry.runApplication(appName, {
  rootTag: document.getElementById('root'),
  initialProps: {
    isDebugMode: true
  }
}); 