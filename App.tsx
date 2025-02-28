import React, { useEffect, useRef, useState } from 'react';
import { SafeAreaView, StatusBar, StyleSheet, TextStyle, Platform, View, ActivityIndicator, Text, TouchableOpacity, Button } from 'react-native';
import { NavigationContainer, DefaultTheme, DarkTheme, NavigationContainerRef } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import HomeScreen from './src/screens/HomeScreen';
import MeasurementScreen from './src/screens/measurement/MeasurementScreen';
import TileConfigScreen from './src/screens/configuration/TileConfigScreen';
import LayoutPreviewScreen from './src/screens/preview/LayoutPreviewScreen';
import CuttingGuideScreen from './src/screens/preview/CuttingGuideScreen';
import MaterialEstimateScreen from './src/screens/preview/MaterialEstimateScreen';
import ExportScreen from './src/screens/export/ExportScreen';
import ProjectDetailScreen from './src/screens/ProjectDetailScreen';
import ProjectsListScreen from './src/screens/ProjectsListScreen';
import HelpScreen from './src/screens/HelpScreen';
import theme from './src/utils/theme';
import { SafeRender } from './src/components/shared/SafeRender';
import { logDebug } from './src/components/shared/SimpleDebug';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { SimpleDebugPanel } from './src/components/shared/SimpleDebug';

// Define the type for our stack navigator parameters
type RootStackParamList = {
  Home: undefined;
  ProjectDetail: { projectId: string };
  ProjectsList: undefined;
  Measurement: undefined;
  TileConfig: { projectId?: string };
  Preview: { projectId: string };
  CuttingGuide: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
  Help: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

// Navigation theme that matches our app theme
const navigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    primary: theme.colors.primary,
    background: '#f5f5f5',
    card: theme.colors.primary,
    text: theme.themeColors.white,
    border: 'transparent',
  },
};

// Default stack navigation options
const defaultScreenOptions = {
  headerStyle: {
    backgroundColor: theme.colors.primary,
  },
  headerTintColor: theme.themeColors.white,
  headerTitleStyle: {
    fontWeight: 'bold',
  } as TextStyle,
};

// Initialize debugging
if (process.env.NODE_ENV !== 'production') {
  console.log('🚀 App initializing in development mode');
  console.log('📱 Platform:', Platform.OS);
  
  // Add more detailed error logging
  const originalConsoleError = console.error;
  console.error = (...args) => {
    originalConsoleError(...args);
    if (args[0] instanceof Error) {
      originalConsoleError('Error stack:', args[0].stack);
    }
  };
}

// Initialize debugging features
const logEvent = (message: string) => {
  console.log(`[App] ${message}`);
  logDebug(message);
};

// Create a more robust error boundary
class AppErrorBoundary extends React.Component {
  state = {
    hasError: false,
    error: null,
    errorInfo: null,
  };

  componentDidCatch(error, errorInfo) {
    // Update state with error details
    this.setState({
      hasError: true,
      error,
      errorInfo,
    });

    // Log the error
    logDebug(`App Error: ${error.toString()}`);
    if (errorInfo && errorInfo.componentStack) {
      logDebug(`Component Stack: ${errorInfo.componentStack}`);
    }
  }

  handleResetError = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
    // Reload the app
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      // Render fallback UI
      return (
        <View style={styles.errorContainer}>
          <StatusBar barStyle="dark-content" />
          <View style={styles.errorContent}>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorMessage}>
              {this.state.error && this.state.error.toString()}
            </Text>
            <Button
              mode="contained"
              onPress={this.handleResetError}
              style={styles.resetButton}
            >
              Reset Application
            </Button>
          </View>
        </View>
      );
    }

    // If no error, render children normally
    return this.props.children;
  }
}

const AppContent = () => {
  const [isReady, setIsReady] = useState(false);
  const [initialState, setInitialState] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const navigationRef = useRef<NavigationContainerRef>(null);
  const hasNavigationMounted = useRef(false);
  const isLoadingAsyncStorage = useRef(false);
  const isMounted = useRef(true);
  
  // Make sure we don't update state after component unmounts
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);
  
  // Load navigation state from AsyncStorage
  useEffect(() => {
    // Avoid concurrent/duplicate loading
    if (isLoadingAsyncStorage.current) return;
    
    const loadNavigationState = async () => {
      isLoadingAsyncStorage.current = true;
      logEvent('App initializing');
      
      try {
        // Skip AsyncStorage on web platform to avoid potential issues
        if (Platform.OS === 'web') {
          if (isMounted.current) {
            setIsReady(true);
          }
          return;
        }
        
        const savedStateString = await AsyncStorage.getItem('navigation-state');
        
        if (savedStateString && isMounted.current) {
          try {
            const state = JSON.parse(savedStateString);
            logEvent('Loaded navigation state');
            setInitialState(state);
          } catch (parseError) {
            logEvent(`Error parsing state: ${parseError.message}`);
            await AsyncStorage.removeItem('navigation-state');
          }
        }
      } catch (e) {
        logEvent(`Error loading state: ${e.message}`);
        if (isMounted.current) {
          setLoadError(null); // Don't show error on web
        }
      } finally {
        if (isMounted.current) {
          setIsReady(true);
          isLoadingAsyncStorage.current = false;
        }
      }
    };

    loadNavigationState();
  }, []);

  // Save navigation state on change
  const onNavigationStateChange = (state) => {
    if (!hasNavigationMounted.current) {
      hasNavigationMounted.current = true;
      logEvent('Navigation mounted');
    }
    
    try {
      const jsonState = JSON.stringify(state);
      AsyncStorage.setItem('navigation-state', jsonState);
      logEvent(`Navigation state saved: ${state?.routes?.[state.index]?.name || 'Unknown'}`);
      
      // Track navigation for debug panel
      if (state?.routes?.[state.index]?.name) {
        trackNavigation(state.routes[state.index].name, 'NAVIGATE');
      }
    } catch (error) {
      logError(`Failed to save navigation state: ${error.message}`);
    }
  };

  // Handle navigation errors
  const onNavigationError = (error) => {
    logEvent(`Navigation error: ${error.message}`);
    logError(`Navigation error: ${error.message}`);
  };

  if (!isReady) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0066CC" />
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    );
  }

  if (loadError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Initialization Error</Text>
        <Text style={styles.errorMessage}>
          Unable to initialize the app: {loadError}
        </Text>
        <TouchableOpacity 
          style={styles.retryButton}
          onPress={() => {
            setLoadError(null);
            setIsReady(false);
            isLoadingAsyncStorage.current = false;
            // Force a retry
            setTimeout(() => {
              if (isMounted.current) {
                setIsReady(true);
              }
            }, 500);
          }}
        >
          <Text style={styles.buttonText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <NavigationContainer
        ref={navigationRef}
        initialState={initialState}
        onStateChange={onNavigationStateChange}
        theme={navigationTheme}
        onError={onNavigationError}
        fallback={
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#0066CC" />
            <Text style={styles.loadingText}>Loading Navigator...</Text>
          </View>
        }
      >
        <SafeAreaView style={styles.container}>
          <StatusBar 
            barStyle="light-content" 
            backgroundColor={theme.colors.primary}
          />
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: {
                backgroundColor: theme.colors.primary,
              },
              headerTintColor: theme.themeColors.white,
              headerTitleStyle: {
                fontWeight: 'bold',
              },
              cardStyle: { backgroundColor: theme.themeColors.background },
            }}
          >
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ 
                title: 'Tile Cutting Assistant',
                onError: (error) => {
                  logEvent(`Navigation error on Home screen: ${error.message}`);
                }
              }} 
            />
            <Stack.Screen 
              name="ProjectsList" 
              component={ProjectsListScreen} 
              options={{ title: 'Your Projects' }} 
            />
            <Stack.Screen 
              name="ProjectDetail" 
              component={ProjectDetailScreen} 
              options={({ route }) => ({ 
                title: `Project ${route.params?.projectId || ''}` 
              })} 
            />
            <Stack.Screen 
              name="Measurement" 
              component={MeasurementScreen} 
              options={{ title: 'Room Measurements' }} 
            />
            <Stack.Screen 
              name="TileConfig" 
              component={TileConfigScreen} 
              options={{ title: 'Tile Configuration' }} 
            />
            <Stack.Screen 
              name="Preview" 
              component={LayoutPreviewScreen} 
              options={{ title: 'Layout Preview' }} 
            />
            <Stack.Screen 
              name="CuttingGuide" 
              component={CuttingGuideScreen} 
              options={{ title: 'Cutting Guide' }} 
            />
            <Stack.Screen 
              name="MaterialEstimate" 
              component={MaterialEstimateScreen} 
              options={{ title: 'Material Estimate' }} 
            />
            <Stack.Screen 
              name="Export" 
              component={ExportScreen} 
              options={{ title: 'Export Project' }} 
            />
            <Stack.Screen 
              name="Help" 
              component={HelpScreen} 
              options={{ title: 'Help & Support' }} 
            />
          </Stack.Navigator>
        </SafeAreaView>
        <SimpleDebugPanel />
      </NavigationContainer>
      {Platform.OS === 'web' && (
        <View style={styles.webDebugContainer} id="debug-log-container">
          <Text style={styles.webDebugTitle}>App Event Log:</Text>
          <View id="debug-log" style={styles.webDebugLog}></View>
        </View>
      )}
    </PaperProvider>
  );
};

// Wrap the entire app with our error boundary
const App = () => {
  // Log app startup
  useEffect(() => {
    logEvent('App started');
    return () => {
      logEvent('App cleanup');
    };
  }, []);

  return (
    <AppErrorBoundary>
      <SafeRender componentName="App">
        <AppContent />
      </SafeRender>
    </AppErrorBoundary>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#333333',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffebee',
  },
  errorTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#d32f2f',
    marginBottom: 10,
  },
  errorMessage: {
    fontSize: 16,
    color: '#333333',
    marginBottom: 20,
    textAlign: 'center',
  },
  errorDetails: {
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    width: '100%',
    maxHeight: 300,
  },
  errorDetailsText: {
    fontFamily: Platform.OS === 'web' ? 'monospace' : 'monospace',
    fontSize: 12,
    color: '#666666',
  },
  webDebugContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    padding: 10,
    maxHeight: 200,
    display: __DEV__ ? 'flex' : 'none', // Only show in development
  },
  webDebugTitle: {
    color: '#4CAF50',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  webDebugLog: {
    overflow: 'auto',
    maxHeight: 150,
  },
  buttonContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
  retryButton: {
    padding: 15,
    backgroundColor: theme.colors.primary,
    borderRadius: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.themeColors.white,
  },
  errorContent: {
    padding: 20,
    maxWidth: 500,
    width: '100%',
  },
  resetButton: {
    marginTop: 20,
  },
});

export default App; 