import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { logDebug } from './SimpleDebug';

interface DebugMonitorProps {
  componentName: string;
  props?: Record<string, any>;
  state?: Record<string, any>;
}

/**
 * A component that monitors renders and logs component lifecycle events
 * This is helpful for debugging rendering issues
 */
export const DebugMonitor = ({ 
  componentName, 
  props = {}, 
  state = {} 
}: DebugMonitorProps): React.ReactElement | null => {
  // Count renders
  const renderCount = React.useRef(0);
  
  // Log initial render
  React.useEffect(() => {
    logDebug(`[DebugMonitor] ${componentName} mounted`);
    
    return () => {
      logDebug(`[DebugMonitor] ${componentName} unmounted`);
    };
  }, [componentName]);
  
  // Increment render count and log
  renderCount.current += 1;
  logDebug(`[DebugMonitor] ${componentName} rendered (${renderCount.current})`);
  
  // Log props and state if they changed
  const prevPropsRef = React.useRef(props);
  const prevStateRef = React.useRef(state);
  
  React.useEffect(() => {
    const prevProps = prevPropsRef.current;
    const propsChanged = Object.keys(props).some(key => prevProps[key] !== props[key]);
    
    if (propsChanged) {
      logDebug(`[DebugMonitor] ${componentName} props changed`);
      prevPropsRef.current = props;
    }
  }, [componentName, props]);
  
  React.useEffect(() => {
    const prevState = prevStateRef.current;
    const stateChanged = Object.keys(state).some(key => prevState[key] !== state[key]);
    
    if (stateChanged) {
      logDebug(`[DebugMonitor] ${componentName} state changed`);
      prevStateRef.current = state;
    }
  }, [componentName, state]);
  
  // Don't render anything in production
  if (process.env.NODE_ENV !== 'development' || Platform.OS !== 'web') {
    return null;
  }
  
  // In development, render a small indicator
  return (
    <View style={styles.container}>
      <Text style={styles.text}>{componentName} ({renderCount.current})</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderBottomLeftRadius: 8,
    zIndex: 9999,
  },
  text: {
    color: '#4CAF50',
    fontSize: 10,
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'monospace',
  },
}); 