import * as React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Platform, 
  ScrollView, 
  TouchableOpacity 
} from 'react-native';

// In-memory log storage
const logs: string[] = [];
const MAX_LOGS = 100;

// Subscribers for log updates
const subscribers: Array<() => void> = [];

/**
 * Log a debug message with timestamp
 */
export function logDebug(message: string): void {
  const timestamp = new Date().toISOString().split('T')[1].split('.')[0];
  const logEntry = `[${timestamp}] ${message}`;
  
  // Add to in-memory logs with a cap
  logs.push(logEntry);
  if (logs.length > MAX_LOGS) {
    logs.shift();
  }
  
  // Notify subscribers
  subscribers.forEach(callback => callback());
  
  // Also log to console for development
  console.log(logEntry);
}

/**
 * Hook to log component lifecycle events
 */
export function useComponentLifecycle(componentName: string): void {
  React.useEffect(() => {
    logDebug(`${componentName} mounted`);
    return () => {
      logDebug(`${componentName} unmounted`);
    };
  }, [componentName]);
}

/**
 * Simple debug panel for web
 */
export const SimpleDebugPanel: React.FC = () => {
  const [visible, setVisible] = React.useState(false);
  const [logEntries, setLogEntries] = React.useState<string[]>([]);
  
  // Subscribe to log updates
  React.useEffect(() => {
    const updateLogs = () => {
      setLogEntries([...logs]);
    };
    
    // Initial load
    updateLogs();
    
    // Subscribe to updates
    subscribers.push(updateLogs);
    
    return () => {
      // Unsubscribe
      const index = subscribers.indexOf(updateLogs);
      if (index !== -1) {
        subscribers.splice(index, 1);
      }
    };
  }, []);
  
  // Only render on web
  if (Platform.OS !== 'web') {
    return null;
  }
  
  if (!visible) {
    return (
      <TouchableOpacity
        style={styles.toggleButton}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.toggleButtonText}>Show Debug</Text>
      </TouchableOpacity>
    );
  }
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Panel</Text>
        <TouchableOpacity onPress={() => setVisible(false)}>
          <Text style={styles.closeButton}>Close</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.logContainer}>
        {logEntries.map((log, index) => (
          <Text key={index} style={styles.logEntry}>{log}</Text>
        ))}
      </ScrollView>
    </View>
  );
};

/**
 * Higher-order component to wrap a component with debug tracking
 */
export function withDebugTracking<P>(
  Component: React.ComponentType<P>,
  displayName: string
): React.ComponentType<P> {
  const WrappedComponent = (props: P) => {
    useComponentLifecycle(`${displayName} (HOC)`);
    
    return <Component {...props} />;
  };
  
  WrappedComponent.displayName = `withDebugTracking(${displayName})`;
  
  return WrappedComponent;
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 400,
    maxWidth: '100%',
    height: 300,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    zIndex: 9999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    backgroundColor: '#333',
  },
  title: {
    color: 'white',
    fontWeight: 'bold',
  },
  closeButton: {
    color: 'white',
    padding: 4,
  },
  logContainer: {
    flex: 1,
    padding: 8,
  },
  logEntry: {
    color: 'white',
    fontSize: 12,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  toggleButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    padding: 8,
    borderRadius: 4,
    zIndex: 9999,
  },
  toggleButtonText: {
    color: 'white',
    fontSize: 12,
  },
}); 