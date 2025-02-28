import React, { useEffect, useState, useRef, useLayoutEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MinimalHomeScreen from './src/screens/MinimalHomeScreen';

/**
 * A diagnostic app that provides detailed render timing and visualization
 * to help debug rendering issues
 */

const Stack = createStackNavigator();

// Define types for events and navigation
type RenderEvent = {
  id: number;
  type: string;
  timestamp: number;
  timeSinceStart: number;
  [key: string]: any;
};

type NavigationProps = {
  navigation: {
    navigate: (screen: string, params?: any) => void;
  };
};

// Simple fallback component for when navigation isn't ready
const FallbackComponent = () => (
  <View style={styles.container}>
    <Text style={styles.headerText}>Loading Navigation...</Text>
  </View>
);

// Component to visualize render events
const RenderTracker = () => {
  const [events, setEvents] = useState<RenderEvent[]>([]);
  const renderCountRef = useRef(0);
  const [renderStart] = useState(Date.now());
  const [elapsedTime, setElapsedTime] = useState(0);

  // Move render count increment to useEffect to avoid side effects during render
  useEffect(() => {
    renderCountRef.current += 1;

    // Update elapsed time
    const timer = setInterval(() => {
      setElapsedTime((Date.now() - renderStart) / 1000);
    }, 1000);

    return () => clearInterval(timer);
  }, [renderStart]);

  // Record render events
  useEffect(() => {
    // Add a render event
    const addEvent = (type: string, details: Record<string, any> = {}) => {
      const timestamp = Date.now();
      const timeSinceStart = timestamp - renderStart;
      
      console.log(`[DiagnosticApp] ${type} at ${timeSinceStart}ms`);
      
      setEvents(prev => [
        ...prev, 
        { 
          id: prev.length, 
          type, 
          timestamp, 
          timeSinceStart,
          ...details 
        }
      ]);
    };

    // Register event handlers
    addEvent('RenderTracker mounted');

    // Monitor DOM for React root rendering
    if (Platform.OS === 'web' && typeof document !== 'undefined') {
      const checkRootInterval = setInterval(() => {
        const root = document.getElementById('root');
        if (root) {
          const children = root.children;
          addEvent('Root check', { 
            childCount: children.length,
            hasContent: children.length > 0,
            innerHtml: children.length > 0 ? 'Has content' : 'Empty' 
          });
          
          // Check for specific React markers
          const reactRoot = root.querySelector('[data-reactroot]');
          if (reactRoot) {
            addEvent('React root found', { 
              element: reactRoot.tagName,
              childCount: reactRoot.children.length 
            });
            clearInterval(checkRootInterval);
          }
        }
      }, 500);

      // Clean up
      return () => {
        clearInterval(checkRootInterval);
        addEvent('RenderTracker unmounted');
      };
    }
  }, [renderStart]);

  // Display the render events
  return (
    <View style={styles.tracker}>
      <Text style={styles.trackerTitle}>
        Render Diagnostic ({renderCountRef.current} renders, {elapsedTime.toFixed(1)}s elapsed)
      </Text>
      <ScrollView style={styles.eventList}>
        {events.map(event => (
          <View key={event.id} style={styles.eventItem}>
            <Text style={styles.eventTime}>{event.timeSinceStart}ms</Text>
            <Text style={styles.eventType}>{event.type}</Text>
            {Object.entries(event)
              .filter(([key]) => !['id', 'type', 'timestamp', 'timeSinceStart'].includes(key))
              .map(([key, value]) => (
                <Text key={key} style={styles.eventDetail}>
                  {key}: {typeof value === 'object' ? JSON.stringify(value) : value}
                </Text>
              ))}
          </View>
        ))}
      </ScrollView>
    </View>
  );
};

// Create a diagnostic home screen with simpler structure
const DiagnosticScreen = ({ navigation }) => {
  const [mounted, setMounted] = useState(false);
  
  // Track component lifecycle
  useEffect(() => {
    console.log('[DiagnosticScreen] Mounting started');
    setMounted(true);
    
    return () => {
      console.log('[DiagnosticScreen] Component unmounting');
    };
  }, []);
  
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Rendering Diagnostic Tool</Text>
      </View>
      
      <RenderTracker />
      
      <View style={styles.contentFrame}>
        <Text style={styles.frameLabel}>MinimalHomeScreen:</Text>
        <View style={styles.componentContainer}>
          <MinimalHomeScreen navigation={navigation} />
        </View>
      </View>
    </SafeAreaView>
  );
};

// Main diagnostic app with explicit client-side rendering
const DiagnosticApp = () => {
  // Use a ref to track initialization to prevent double mounting
  const initialized = useRef(false);
  const [isClient, setIsClient] = useState(false);
  
  // Set up client-side only on mount
  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      console.log('[DiagnosticApp] Initializing at', new Date().toISOString());
      
      // Mark the start of rendering for performance measurement
      if (typeof performance !== 'undefined' && performance.mark) {
        performance.mark('diagnostic-app-start');
      }
      
      // Set client-side rendering flag
      setIsClient(true);
    }
    
    return () => {
      console.log('[DiagnosticApp] Unmounting at', new Date().toISOString());
    };
  }, []);
  
  // Use a simpler structure for the navigation setup
  if (!isClient) {
    return <FallbackComponent />;
  }
  
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Diagnostic">
        <Stack.Screen
          name="Diagnostic"
          component={DiagnosticScreen}
          options={{ 
            title: 'Render Diagnostic',
            headerShown: false
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 15,
    backgroundColor: '#2196F3',
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  subheaderText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 10,
    backgroundColor: '#e0e0e0',
  },
  controlLabel: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  timeLabel: {
    fontSize: 14,
  },
  tracker: {
    padding: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 4,
    margin: 10,
    maxHeight: 200,
  },
  trackerTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  eventList: {
    maxHeight: 150,
  },
  eventItem: {
    padding: 5,
    borderBottomWidth: 1,
    borderBottomColor: '#ddd',
  },
  eventTime: {
    fontWeight: 'bold',
    color: '#2196F3',
  },
  eventType: {
    fontWeight: 'bold',
  },
  eventDetail: {
    fontSize: 12,
    color: '#666',
    marginLeft: 10,
  },
  contentFrame: {
    margin: 10,
    flex: 1,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },
  frameLabel: {
    position: 'absolute',
    top: -10,
    left: 10,
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 5,
    zIndex: 1,
    fontSize: 12,
    fontWeight: 'bold',
  },
  componentContainer: {
    flex: 1,
    padding: 10,
  },
});

export default DiagnosticApp; 