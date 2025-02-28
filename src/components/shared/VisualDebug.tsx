import * as React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Platform } from 'react-native';

// Store logs in memory
let logs: Array<{type: 'info' | 'error' | 'warning', message: string, timestamp: Date}> = [];
let componentMounts: Record<string, {mountTime: Date, unmountTime?: Date}> = {};
let renderCounts: Record<string, number> = {};
let lifecycleEvents: Array<{component: string, event: string, timestamp: Date}> = [];
let navigationEvents: Array<{route: string, action: string, timestamp: Date}> = [];

// Maximum number of logs to keep
const MAX_LOGS = 100;

// Add a log entry
export const logInfo = (message: string): void => {
  logs.unshift({ type: 'info', message, timestamp: new Date() });
  if (logs.length > MAX_LOGS) logs.pop();
  console.log(`[INFO] ${message}`);
};

export const logError = (message: string): void => {
  logs.unshift({ type: 'error', message, timestamp: new Date() });
  if (logs.length > MAX_LOGS) logs.pop();
  console.error(`[ERROR] ${message}`);
};

export const logWarning = (message: string): void => {
  logs.unshift({ type: 'warning', message, timestamp: new Date() });
  if (logs.length > MAX_LOGS) logs.pop();
  console.warn(`[WARNING] ${message}`);
};

// Track component lifecycle
export const trackComponentMount = (componentName: string): void => {
  componentMounts[componentName] = { mountTime: new Date() };
  lifecycleEvents.unshift({ component: componentName, event: 'MOUNT', timestamp: new Date() });
  if (lifecycleEvents.length > MAX_LOGS) lifecycleEvents.pop();
  
  // Track render counts
  renderCounts[componentName] = (renderCounts[componentName] || 0) + 1;
  logInfo(`Component mounted: ${componentName}`);
};

export const trackComponentUnmount = (componentName: string): void => {
  if (componentMounts[componentName]) {
    componentMounts[componentName].unmountTime = new Date();
  }
  lifecycleEvents.unshift({ component: componentName, event: 'UNMOUNT', timestamp: new Date() });
  if (lifecycleEvents.length > MAX_LOGS) lifecycleEvents.pop();
  logInfo(`Component unmounted: ${componentName}`);
};

export const trackComponentRender = (componentName: string): void => {
  renderCounts[componentName] = (renderCounts[componentName] || 0) + 1;
  lifecycleEvents.unshift({ component: componentName, event: 'RENDER', timestamp: new Date() });
  if (lifecycleEvents.length > MAX_LOGS) lifecycleEvents.pop();
};

// Track navigation
export const trackNavigation = (route: string, action: string): void => {
  navigationEvents.unshift({ route, action, timestamp: new Date() });
  if (navigationEvents.length > MAX_LOGS) navigationEvents.pop();
  logInfo(`Navigation: ${action} to ${route}`);
};

// Higher-order component for tracking
export function withTracking<P>(
  WrappedComponent: React.ComponentType<P>,
  componentName: string
): React.ComponentType<P> {
  return (props: P) => {
    React.useEffect(() => {
      trackComponentMount(componentName);
      return () => trackComponentUnmount(componentName);
    }, []);

    React.useEffect(() => {
      trackComponentRender(componentName);
    });

    return <WrappedComponent {...props} />;
  };
}

// Visual Debug Panel Component
interface DebugPanelProps {
  visible?: boolean;
}

export const DebugPanel: React.FC<DebugPanelProps> = ({ visible = true }) => {
  const [isVisible, setIsVisible] = React.useState(visible);
  const [activeTab, setActiveTab] = React.useState<'logs' | 'components' | 'navigation'>('logs');
  const [refreshKey, setRefreshKey] = React.useState(0);

  // Force refresh the panel
  const refreshPanel = () => {
    setRefreshKey((prev: number) => prev + 1);
  };

  // Clear all logs
  const clearLogs = () => {
    logs = [];
    refreshPanel();
  };

  // Toggle visibility
  const toggleVisibility = () => {
    setIsVisible(!isVisible);
  };

  // Auto-refresh every second
  React.useEffect(() => {
    if (isVisible) {
      const interval = setInterval(() => {
        refreshPanel();
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isVisible]);

  // Only render on web platform
  if (Platform.OS !== 'web' || !isVisible) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Debug Panel</Text>
        <View style={styles.controls}>
          <TouchableOpacity style={styles.button} onPress={refreshPanel}>
            <Text style={styles.buttonText}>Refresh</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={clearLogs}>
            <Text style={styles.buttonText}>Clear</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={toggleVisibility}>
            <Text style={styles.buttonText}>Hide</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.tabs}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'logs' && styles.activeTab]} 
          onPress={() => setActiveTab('logs')}
        >
          <Text style={styles.tabText}>Logs</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'components' && styles.activeTab]} 
          onPress={() => setActiveTab('components')}
        >
          <Text style={styles.tabText}>Components</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'navigation' && styles.activeTab]} 
          onPress={() => setActiveTab('navigation')}
        >
          <Text style={styles.tabText}>Navigation</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView style={styles.content}>
        {activeTab === 'logs' && (
          <>
            {logs.map((log, index) => (
              <View 
                key={`log-${index}-${refreshKey}`} 
                style={[
                  styles.logItem, 
                  log.type === 'error' && styles.errorLog,
                  log.type === 'warning' && styles.warningLog
                ]}
              >
                <Text style={styles.timestamp}>
                  {log.timestamp.toLocaleTimeString()}
                </Text>
                <Text style={styles.logText}>{log.message}</Text>
              </View>
            ))}
            {logs.length === 0 && (
              <Text style={styles.emptyText}>No logs recorded</Text>
            )}
          </>
        )}
        
        {activeTab === 'components' && (
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Component Lifecycle</Text>
            </View>
            {Object.entries(renderCounts).map(([component, count]) => (
              <View key={`component-${component}-${refreshKey}`} style={styles.componentItem}>
                <Text style={styles.componentName}>{component}</Text>
                <Text style={styles.componentDetail}>Renders: {count}</Text>
                {componentMounts[component] && (
                  <Text style={styles.componentDetail}>
                    Mounted: {componentMounts[component].mountTime.toLocaleTimeString()}
                    {componentMounts[component].unmountTime && 
                      ` | Unmounted: ${componentMounts[component].unmountTime.toLocaleTimeString()}`}
                  </Text>
                )}
              </View>
            ))}
            
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent Lifecycle Events</Text>
            </View>
            {lifecycleEvents.map((event, index) => (
              <View key={`event-${index}-${refreshKey}`} style={styles.eventItem}>
                <Text style={styles.timestamp}>{event.timestamp.toLocaleTimeString()}</Text>
                <Text style={styles.eventText}>
                  {event.component}: <Text style={styles.eventType}>{event.event}</Text>
                </Text>
              </View>
            ))}
            
            {Object.keys(renderCounts).length === 0 && (
              <Text style={styles.emptyText}>No component activity recorded</Text>
            )}
          </>
        )}
        
        {activeTab === 'navigation' && (
          <>
            {navigationEvents.map((event, index) => (
              <View key={`nav-${index}-${refreshKey}`} style={styles.navItem}>
                <Text style={styles.timestamp}>{event.timestamp.toLocaleTimeString()}</Text>
                <Text style={styles.navText}>
                  {event.action} to <Text style={styles.navRoute}>{event.route}</Text>
                </Text>
              </View>
            ))}
            {navigationEvents.length === 0 && (
              <Text style={styles.emptyText}>No navigation events recorded</Text>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
};

// Minimized version that can be toggled
export const DebugButton: React.FC = () => {
  const [showPanel, setShowPanel] = React.useState(false);
  
  // Only render on web platform
  if (Platform.OS !== 'web') {
    return null;
  }
  
  return (
    <>
      {showPanel && <DebugPanel visible={true} />}
      <TouchableOpacity 
        style={debugButtonStyles.debugButton} 
        onPress={() => setShowPanel(!showPanel)}
      >
        <Text style={debugButtonStyles.debugButtonText}>
          {showPanel ? 'Hide Debug' : 'Show Debug'}
        </Text>
      </TouchableOpacity>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 400,
    height: 300,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    borderTopLeftRadius: 8,
    zIndex: 9999,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  title: {
    color: '#fff',
    fontWeight: 'bold',
  },
  controls: {
    flexDirection: 'row',
  },
  button: {
    marginLeft: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: '#333',
    borderRadius: 4,
  },
  buttonText: {
    color: '#fff',
    fontSize: 12,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#444',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#333',
  },
  tabText: {
    color: '#fff',
    fontSize: 12,
  },
  content: {
    flex: 1,
  },
  logItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  errorLog: {
    backgroundColor: 'rgba(255, 0, 0, 0.2)',
  },
  warningLog: {
    backgroundColor: 'rgba(255, 255, 0, 0.1)',
  },
  timestamp: {
    color: '#888',
    fontSize: 10,
    marginBottom: 2,
  },
  logText: {
    color: '#fff',
    fontSize: 12,
  },
  emptyText: {
    color: '#888',
    fontSize: 12,
    padding: 16,
    textAlign: 'center',
  },
  sectionHeader: {
    backgroundColor: '#222',
    padding: 8,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  componentItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  componentName: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  componentDetail: {
    color: '#ccc',
    fontSize: 10,
    marginTop: 2,
  },
  eventItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  eventText: {
    color: '#fff',
    fontSize: 12,
  },
  eventType: {
    color: '#4caf50',
    fontWeight: 'bold',
  },
  navItem: {
    padding: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  navText: {
    color: '#fff',
    fontSize: 12,
  },
  navRoute: {
    color: '#2196f3',
    fontWeight: 'bold',
  },
});

const debugButtonStyles = StyleSheet.create({
  debugButton: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 4,
    zIndex: 9999,
  },
  debugButtonText: {
    color: '#fff',
    fontSize: 12,
  },
}); 