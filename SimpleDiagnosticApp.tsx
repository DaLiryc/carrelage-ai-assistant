// @ts-ignore -- Ignore type errors for now to test functionality
import React, { useState, useEffect, useRef, useCallback, ReactNode } from 'react';
// Import gesture handler at the top
// @ts-ignore -- Ignore type errors for now to test functionality
import 'react-native-gesture-handler';
// @ts-ignore -- Ignore type errors for now to test functionality
import { View, Text, StyleSheet, SafeAreaView, ScrollView, Button, TouchableOpacity } from 'react-native';
// Import navigation components with proper types
import { NavigationContainer } from '@react-navigation/native';
// @ts-ignore -- Ignore type errors for navigation stack
import { createStackNavigator, StackNavigationProp } from '@react-navigation/stack';
// @ts-ignore -- Ignore type errors for navigation container ref
import { createNavigationContainerRef } from '@react-navigation/native';
// Import our screen
import HomeScreen from './src/screens/HomeScreen';
import { logDebug } from './src/components/shared/SimpleDebug';

/**
 * A diagnostic app that incrementally adds navigation components to diagnose issues
 * With a simpler approach to navigation rendering
 */

// Define types for our navigation
type RootStackParamList = {
  Home: undefined;
  Second: undefined;
};

type NavigationProps = {
  navigation: StackNavigationProp<RootStackParamList>;
};

// Define SimpleHomeScreen props
interface SimpleHomeScreenProps {
  enableCounter?: boolean;
}

// Define error event type
interface CustomErrorEvent {
  error: Error & {
    filename?: string;
    lineno?: number;
  };
}

// Define render event type
interface RenderEvent {
  current: number;
}

// Define IncrementalNavigationTester props
interface IncrementalNavigationTesterProps {
  children: ReactNode;
}

// Create a global navigation reference that can be used outside of the React tree
const navigationRef = createNavigationContainerRef<RootStackParamList>();

// Create the navigation stack outside of the render function
const Stack = createStackNavigator<RootStackParamList>();

// Make navigation ref globally available for debugging
if (typeof window !== 'undefined') {
  // @ts-ignore -- This is added for diagnostic purposes
  window._NAVIGATION_REF = navigationRef;
}

// Navigation helper for direct DOM manipulation
const DirectNavigation = {
  // Navigate to a screen with the given ID, title and content
  navigateTo: (screenId: string, title: string, content: React.ReactNode): void => {
    console.log(`[DirectNavigation] Navigating to screen: ${screenId}`);
    
    try {
      // Hide the main content
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        mainContent.style.display = 'none';
        console.log('[DirectNavigation] Main content hidden');
      } else {
        console.warn('[DirectNavigation] Could not find main-content element');
      }
      
      // Check if screen already exists, reuse if it does
      let screenElement = document.getElementById(screenId);
      if (!screenElement) {
        console.log(`[DirectNavigation] Creating new screen with ID: ${screenId}`);
        
        // Create a new screen element
        screenElement = document.createElement('div');
        screenElement.id = screenId;
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.position = 'fixed';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.top = '0';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.left = '0';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.width = '100%';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.height = '100%';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.backgroundColor = '#ffffff';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.zIndex = '1000';
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.overflow = 'auto';
        
        // Add the HTML content to the screen
        screenElement.innerHTML = DirectNavigation.createScreenContent(title, content);
        
        // Append to the root element
        const rootElement = document.getElementById('root');
        if (rootElement) {
          rootElement.appendChild(screenElement);
          console.log(`[DirectNavigation] Screen ${screenId} appended to root element`);
        } else {
          console.error('[DirectNavigation] Could not find root element to append screen');
        }
        
        // Add event listener to the back button
        setTimeout(() => {
          const backButton = document.getElementById(`${screenId}-back-button`);
          if (backButton) {
            backButton.addEventListener('click', () => DirectNavigation.goBack(screenId));
            console.log(`[DirectNavigation] Back button event listener attached for ${screenId}`);
          }
        }, 0);
      } else {
        screenElement.style.display = 'block';
        console.log(`[DirectNavigation] Reusing existing screen: ${screenId}`);
      }
    } catch (error) {
      console.error('[DirectNavigation] Error during navigation:', error);
    }
  },
  
  // Return to the main content from the current screen
  goBack: (screenId: string): void => {
    console.log(`[DirectNavigation] Going back from screen: ${screenId}`);
    
    try {
      // Hide the current screen
      const screenElement = document.getElementById(screenId);
      if (screenElement) {
        // @ts-ignore -- Element.style is a valid property in the browser
        screenElement.style.display = 'none';
        console.log(`[DirectNavigation] Screen ${screenId} hidden`);
      }
      
      // Show the main content
      const mainContent = document.getElementById('main-content');
      if (mainContent) {
        // @ts-ignore -- Element.style is a valid property in the browser
        mainContent.style.display = 'block';
        console.log('[DirectNavigation] Main content shown');
      }
    } catch (error) {
      console.error('[DirectNavigation] Error during back navigation:', error);
    }
  },
  
  // Create screen content HTML with consistent styling
  createScreenContent: (title: string, message: React.ReactNode): string => {
    const bgColor = title.toLowerCase().includes('emergency') ? '#fff3cd' : '#d4edda';
    const textColor = title.toLowerCase().includes('emergency') ? '#856404' : '#155724';
    const borderColor = title.toLowerCase().includes('emergency') ? '#ffeeba' : '#c3e6cb';
    
    return `
      <div style="padding: 16px; background-color: ${bgColor}; height: 100%; box-sizing: border-box;">
        <div style="background-color: ${bgColor}; color: ${textColor}; padding: 16px; border: 1px solid ${borderColor}; border-radius: 4px; margin-bottom: 16px;">
          <h2 style="margin: 0 0 8px 0; font-size: 18px;">${title}</h2>
          <p>${message}</p>
        </div>
        <button id="${title.toLowerCase().replace(/\s+/g, '-')}-screen-back-button" style="background-color: #007bff; color: white; border: none; padding: 8px 16px; border-radius: 4px; cursor: pointer;">Go Back</button>
      </div>
    `;
  }
};

// Add a RenderTracker component to debug component rendering issues
const RenderTracker = ({ componentName }: { componentName: string }) => {
  const [renderCount, setRenderCount] = useState(0);
  const renderRef = useRef(0);
  
  // Use useEffect with empty dependency array to only increment on mount
  useEffect(() => {
    const id = setInterval(() => {
      renderRef.current += 1;
      setRenderCount(renderRef.current);
    }, 3000); // Update every 3 seconds to avoid too many renders
    
    return () => clearInterval(id);
  }, []);
  
  // Use separate useEffect for logging without state updates
  useEffect(() => {
    console.log(`[RenderTracker] ${componentName} rendered (count: ${renderCount})`);
  }, [renderCount, componentName]);
  
  return (
    <View style={styles.renderTracker}>
      <Text style={styles.renderTrackerText}>
        {componentName}: {renderCount} renders
      </Text>
    </View>
  );
};

// Enhanced Error Boundary Component with more detailed error reporting
const EnhancedErrorLogger = ({ children, componentName = "Unknown" }) => {
  const [hasError, setHasError] = useState(false);
  const [error, setError] = useState(null);
  const [errorInfo, setErrorInfo] = useState(null);
  
  // Class component style error boundary implemented as a function component
  useEffect(() => {
    const errorHandler = (event) => {
      console.error(`[EnhancedErrorLogger] Caught error in ${componentName}:`, event.error);
      setHasError(true);
      setError(event.error?.toString() || 'Unknown error');
      // Try to get more detailed error info
      if (event.error?.stack) {
        setErrorInfo(event.error.stack);
      }
      event.preventDefault(); // Prevent the error from crashing the app
    };
    
    window.addEventListener('error', errorHandler);
    console.log(`[EnhancedErrorLogger] Registered error handler for ${componentName}`);
    
    return () => {
      console.log(`[EnhancedErrorLogger] Removing error handler for ${componentName}`);
      window.removeEventListener('error', errorHandler);
    };
  }, [componentName]);
  
  if (hasError) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Error in {componentName}:</Text>
        <Text style={styles.errorItem}>{error}</Text>
        {errorInfo && (
          <ScrollView style={{ maxHeight: 200, marginVertical: 8 }}>
            <Text style={styles.errorItem}>{errorInfo}</Text>
          </ScrollView>
        )}
        <Button 
          title="Reset Error State" 
          onPress={() => setHasError(false)} 
        />
      </View>
    );
  }
  
  return (
    <View style={{ flex: 1 }}>
      {children}
      <RenderTracker componentName={`EnhancedErrorLogger(${componentName})`} />
    </View>
  );
};

// Simple component to display environment info
const EnvironmentInfo = () => {
  const [info, setInfo] = useState({
    platform: 'Initializing...',
    userAgent: 'Loading...',
    viewport: 'Calculating...',
    renderTime: 'Measuring...',
    errors: [] as string[]
  });

  useEffect(() => {
    try {
      // Only run in browser environment
      if (typeof window !== 'undefined') {
        const platform = typeof navigator !== 'undefined' ? navigator.platform : 'unknown';
        const userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown';
        const viewport = `${window.innerWidth}x${window.innerHeight}`;
        const renderTime = `${performance.now().toFixed(2)}ms`;

        setInfo({
          platform,
          userAgent,
          viewport, 
          renderTime,
          errors: []
        });

        // Monitor for errors
        const errorHandler = (event: CustomErrorEvent) => {
          setInfo(current => ({
            ...current,
            errors: [...current.errors, `${event.error.message} (${event.error.filename}:${event.error.lineno})`]
          }));
          console.error('Caught error:', event.error);
        };

        window.addEventListener('error', errorHandler);
        
        return () => {
          window.removeEventListener('error', errorHandler);
        };
      }
    } catch (err) {
      console.error('Error in EnvironmentInfo:', err);
      setInfo(current => ({
        ...current,
        errors: [...current.errors, `Error initializing: ${err}`]
      }));
    }
  }, []);

  return (
    <View style={styles.infoContainer}>
      <Text style={styles.infoTitle}>Environment Information</Text>
      <Text style={styles.infoItem}>Platform: {info.platform}</Text>
      <Text style={styles.infoItem}>Viewport: {info.viewport}</Text>
      <Text style={styles.infoItem}>Render Time: {info.renderTime}</Text>
      <RenderTracker componentName="EnvironmentInfo" />
      
      {info.errors.length > 0 && (
        <>
          <Text style={styles.errorTitle}>Errors Detected:</Text>
          {info.errors.map((error, index) => (
            <Text key={index} style={styles.errorItem}>{error}</Text>
          ))}
        </>
      )}
    </View>
  );
};

// Update SimpleHomeScreen to prevent unnecessary re-renders
const SimpleHomeScreen = React.memo(({ enableCounter = false }: SimpleHomeScreenProps) => {
  const [counter, setCounter] = useState(0);
  
  // Remove this effect - it causes a render on every cycle without dependencies
  /* useEffect(() => {
    console.log(`[SimpleHomeScreen] Component rendered, counter: ${counter}`);
  }); */
  
  // Only log on first render and counter changes
  useEffect(() => {
    console.log(`[SimpleHomeScreen] Counter updated: ${counter}`);
  }, [counter]);
  
  // Only run the timer effect when enableCounter changes
  useEffect(() => {
    if (!enableCounter) return;
    
    console.log('[SimpleHomeScreen] Starting counter interval');
    const timer = setInterval(() => {
      setCounter(prev => prev + 1);
    }, 1000);
    
    return () => {
      console.log('[SimpleHomeScreen] Cleaning up counter interval');
      clearInterval(timer);
    };
  }, [enableCounter]);
  
  // Log when the component mounts/unmounts
  useEffect(() => {
    console.log('[SimpleHomeScreen] Component mounted');
    return () => console.log('[SimpleHomeScreen] Component unmounted');
  }, []);
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Home Screen</Text>
      
      {enableCounter ? (
        <Text style={styles.counter}>Counter: {counter}</Text>
      ) : (
        <Text style={styles.counterDisabled}>Counter disabled for performance</Text>
      )}
      
      <RenderTracker componentName="SimpleHomeScreen" />
    </View>
  );
});

// Memoize the navigation screen components to prevent unnecessary re-renders
const HomeScreenForNav: React.FC<NavigationProps> = React.memo(({ navigation }) => {
  useEffect(() => {
    console.log('[HomeScreenForNav] Component mounted');
    return () => console.log('[HomeScreenForNav] Component unmounted');
  }, []);
  
  const handleNavigation = useCallback(() => {
    console.log('[HomeScreenForNav] Attempting to navigate to Second');
    try {
      navigation.navigate('Second');
      console.log('[HomeScreenForNav] Navigation.navigate called successfully');
    } catch (e) {
      console.error('[HomeScreenForNav] Navigation failed:', e);
    }
  }, [navigation]);
  
  return (
    <View style={{
      flex: 1,
      backgroundColor: '#ffffff',
      padding: 20,
      minHeight: '100%'
    }}>
      <View style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Text style={{
          fontSize: 24,
          marginBottom: 20
        }}>Home Screen</Text>
        <TouchableOpacity
          style={{
            backgroundColor: '#007AFF',
            padding: 15,
            borderRadius: 8,
            minWidth: 200,
            alignItems: 'center'
          }}
          onPress={handleNavigation}
        >
          <Text style={{ color: '#ffffff', fontSize: 16 }}>Go to Second Screen</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

HomeScreenForNav.displayName = 'HomeScreenForNav';

const SecondScreen: React.FC<NavigationProps> = React.memo(({ navigation }) => {
  useEffect(() => {
    console.log('[SecondScreen] Component mounted');
    return () => console.log('[SecondScreen] Component unmounted');
  }, []);

  const handleGoBack = useCallback(() => {
    console.log('[SecondScreen] Attempting to go back');
    try {
      navigation.goBack();
      console.log('[SecondScreen] Navigation.goBack called successfully');
    } catch (e) {
      console.error('[SecondScreen] Navigation failed:', e);
    }
  }, [navigation]);

  return (
    <View style={{
      flex: 1,
      backgroundColor: '#ffffff',
      padding: 20,
      minHeight: '100%'
    }}>
      <View style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <Text style={{
          fontSize: 24,
          marginBottom: 20
        }}>Second Screen</Text>
        <TouchableOpacity
          style={{
            backgroundColor: '#007AFF',
            padding: 15,
            borderRadius: 8,
            minWidth: 200,
            alignItems: 'center'
          }}
          onPress={handleGoBack}
        >
          <Text style={{ color: '#ffffff', fontSize: 16 }}>Go Back</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
});

SecondScreen.displayName = 'SecondScreen';

// Main content screen component
const MainContent = ({ navigation }) => {
  // Track component renders
  const renderCountRef = useRef(0);
  renderCountRef.current += 1;
  
  console.log('MainContent rendering, count:', renderCountRef.current);
  
  // Create a safe navigation object that won't crash if methods are missing
  // If we're in the Stack Navigator, use the provided navigation prop directly
  const safeNavigation = navigation || {
    navigate: (screenName, params) => {
      console.log(`Navigation requested to: ${screenName}`, params);
      try {
        if (navigation && navigation.navigate) {
          navigation.navigate(screenName, params);
        } else {
          console.warn('Navigation object not available or missing navigate method');
        }
      } catch (err) {
        console.error('Error during navigation:', err);
      }
    },
    goBack: () => {
      console.log('Navigation goBack requested');
      try {
        if (navigation && navigation.goBack) {
          navigation.goBack();
        } else {
          console.warn('Navigation object not available or missing goBack method');
        }
      } catch (err) {
        console.error('Error during goBack:', err);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Main Screen (Rendered {renderCountRef.current} times)</Text>
      </View>
      
      <ScrollView style={styles.content}>
        <RenderTracker componentName="MainContent" />
        <EnvironmentInfo />
        <SimpleHomeScreen enableCounter={false} />
        
        {/* Navigation Test Section */}
        <View style={styles.navigationTestContainer}>
          <Text style={styles.navigationTestTitle}>Navigation Test Section</Text>
          <Text style={styles.infoItem}>Try navigating to see if it works</Text>
          
          <View style={styles.buttonContainer}>
            <Button
              title="Navigate to Second Screen"
              onPress={() => {
                // Use our structured navigation helper
                console.log("Regular navigation button pressed");
                
                const screenContent = DirectNavigation.createScreenContent(
                  "Regular Navigation Content", 
                  "This confirms the regular navigation button is now working."
                );
                
                DirectNavigation.navigateTo(
                  'regular-second-screen',
                  'Regular Navigation Screen',
                  screenContent
                );
              }}
            />
          </View>
          
          <TouchableOpacity 
            style={styles.customButton}
            onPress={() => {
              console.log("Custom button pressed - attempting to navigate");
              safeNavigation.navigate('Second');
            }}
          >
            <Text style={styles.customButtonText}>Custom Navigate Button</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.componentContainer}>
          <Text style={styles.infoTitle}>HomeScreen Component:</Text>
          <HomeScreen 
            navigation={safeNavigation} 
          />
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Navigation Container Test
        </Text>
        <RenderTracker componentName="Footer" />
      </View>
    </SafeAreaView>
  );
};

// Multi-step Navigation Testing Component
const IncrementalNavigationTester: React.FC<IncrementalNavigationTesterProps> = ({ children }) => {
  const [navigationState, setNavigationState] = useState('none'); // 'none', 'container-only', 'full'
  const [hasErrored, setHasErrored] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  
  // Create Stack Navigator outside render
  const Stack = createStackNavigator();
  
  const changeNavigationState = (newState: string) => {
    try {
      console.log(`Changing navigation state from ${navigationState} to ${newState}`);
      setNavigationState(newState);
      // Reset any previous errors when changing state
      setHasErrored(false);
      setErrorMessage('');
    } catch (err) {
      console.error('Error changing navigation state:', err);
      setHasErrored(true);
      setErrorMessage(err instanceof Error ? err.message : String(err));
    }
  };
  
  useEffect(() => {
    const handleError = (event: CustomErrorEvent) => {
      console.error('Caught error:', event.error);
      setHasErrored(true);
      setErrorMessage(event.error.message || 'Unknown error occurred');
    };

    window.addEventListener('error', handleError as unknown as EventListener);
    return () => {
      window.removeEventListener('error', handleError as unknown as EventListener);
    };
  }, []);
  
  const renderFullNavigation = () => {
    console.log('[Navigation] Rendering full navigation stack');
    try {
      return (
        <View style={{ 
          flex: 1,
          height: '100vh',
          width: '100%',
          backgroundColor: '#ffffff',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 1
        }}>
          <NavigationContainer
            ref={navigationRef}
            onReady={() => console.log('[Navigation] Container is ready')}
            onStateChange={(state) => console.log('[Navigation] State changed:', state ? JSON.stringify(state) : 'null')}
            fallback={<Text style={{ padding: 20 }}>Loading Navigation...</Text>}
          >
            <Stack.Navigator
              initialRouteName="Home"
              screenOptions={{
                headerShown: true,
                headerStyle: {
                  backgroundColor: '#ffffff',
                },
                headerTintColor: '#000000',
                cardStyle: { 
                  backgroundColor: '#ffffff'
                }
              }}
            >
              <Stack.Screen 
                name="Home" 
                component={HomeScreenForNav}
                options={{ 
                  title: 'Home'
                }}
              />
              <Stack.Screen 
                name="Second" 
                component={SecondScreen}
                options={{ 
                  title: 'Second Screen'
                }}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </View>
      );
    } catch (error) {
      console.error('[Navigation] Failed to render full navigation:', error);
      return (
        <View style={{flex: 1, padding: 20}}>
          <Text style={{color: 'red'}}>Navigation Error: {error.message}</Text>
        </View>
      );
    }
  };
  
  const renderNavigationState = () => {
    switch (navigationState) {
      case 'none':
        return children;
      
      case 'container-only':
        // Only render the NavigationContainer
        return (
          <ErrorLogger componentName="NavigationContainer">
            <NavigationContainer>
              <View style={{ flex: 1, backgroundColor: '#fff' }}>
                <Text style={styles.navStateText}>NavigationContainer ONLY - No Stack Navigator</Text>
                {children}
              </View>
            </NavigationContainer>
          </ErrorLogger>
        );
      
      case 'full':
        // Use our improved full navigation renderer
        return renderFullNavigation();
      
      default:
        return children;
    }
  };
  
  return (
    <View style={{ flex: 1 }}>
      <View style={styles.toggleContainer}>
        <Text style={styles.toggleTitle}>
          Navigation Testing: {
            navigationState === 'none' ? 'DISABLED' :
            navigationState === 'container-only' ? 'CONTAINER ONLY' :
            'FULL NAVIGATION'
          }
        </Text>
        
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={[
              styles.stateButton, 
              navigationState === 'none' ? styles.activeStateButton : null
            ]}
            onPress={() => changeNavigationState('none')}
          >
            <Text style={styles.stateButtonText}>
              No Navigation
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.stateButton, 
              navigationState === 'container-only' ? styles.activeStateButton : null
            ]}
            onPress={() => changeNavigationState('container-only')}
          >
            <Text style={styles.stateButtonText}>
              Container Only
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.stateButton, 
              navigationState === 'full' ? styles.activeStateButton : null
            ]}
            onPress={() => changeNavigationState('full')}
          >
            <Text style={styles.stateButtonText}>
              Full Navigation
            </Text>
          </TouchableOpacity>
        </View>
        
        {navigationState === 'full' && (
          <View style={styles.emergencyNavContainer}>
            <Text style={styles.emergencyNavTitle}>Emergency Navigation Controls</Text>
            <Text style={styles.emergencyNavDesc}>Use these if the Stack Navigator isn't visible</Text>
            
            <View style={styles.emergencyButtonRow}>
              <TouchableOpacity
                style={styles.emergencyButton}
                onPress={() => {
                  // Try to use the navigationRef directly
                  if (navigationRef && navigationRef.isReady()) {
                    console.log('Using navigation ref to navigate');
                    navigationRef.navigate('Second');
                  } else {
                    console.log('Navigation ref not ready, using fallback');
                    // Fall back to direct navigation if the ref isn't working
                    const screenContent = DirectNavigation.createScreenContent(
                      "Emergency Navigation Content", 
                      "The emergency navigation is working, but the Stack Navigator might not be configured properly.",
                      '#ffeb3b',
                      '#f57f17'
                    );
                    
                    DirectNavigation.navigateTo(
                      'emergency-second-screen',
                      'Emergency Second Screen',
                      screenContent
                    );
                  }
                }}
              >
                <Text style={styles.emergencyButtonText}>Navigate to Second Screen</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[styles.emergencyButton, { backgroundColor: '#dc3545' }]}
                onPress={() => changeNavigationState('none')}
              >
                <Text style={styles.emergencyButtonText}>Exit Navigation Mode</Text>
              </TouchableOpacity>
            </View>
            
            <View style={styles.infoContainer} style={{marginTop: 8, backgroundColor: '#e9ecef'}}>
              <Text style={styles.infoTitle}>Navigation Debug Info</Text>
              <Text style={styles.infoItem}>Navigation Ref Ready: {navigationRef?.isReady() ? 'Yes' : 'No'}</Text>
              <Text style={styles.infoItem}>Current Route: {navigationRef?.isReady() ? navigationRef.getCurrentRoute()?.name || 'None' : 'N/A'}</Text>
            </View>
          </View>
        )}
        
        {hasErrored && (
          <View style={styles.errorContainer}>
            <Text style={styles.errorTitle}>Navigation Toggle Error:</Text>
            <Text style={styles.errorItem}>{errorMessage}</Text>
            <Button 
              title="Clear Error" 
              onPress={() => setHasErrored(false)} 
              color="#f0ad4e" 
            />
          </View>
        )}
      </View>
      
      {renderNavigationState()}
    </View>
  );
};

// App container that renders based on the debug mode
const SimpleDiagnosticApp = (props: { isDebugMode?: boolean }) => {
  // Track initialization  
  const isDebugMode = props.isDebugMode === true;
  
  // Log the mode we're running in
  useEffect(() => {
    logDebug(`SimpleDiagnosticApp mounted in ${isDebugMode ? 'DEBUG' : 'NORMAL'} mode`);
    return () => logDebug('SimpleDiagnosticApp unmounted');
  }, [isDebugMode]);
  
  // In normal mode, just render the navigation container with HomeScreen
  if (!isDebugMode) {
    return (
      <View style={[styles.container, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }]}>
        <NavigationContainer ref={navigationRef}>
          <View style={styles.navigationWrapper}>
            <Stack.Navigator 
              initialRouteName="Home"
              screenOptions={{
                cardStyle: { flex: 1 },
                headerStyle: {
                  backgroundColor: '#ffffff',
                },
                headerTintColor: '#000000',
              }}
            >
              <Stack.Screen 
                name="Home" 
                component={HomeScreen} 
                options={{ title: 'Carrelage Tile Assistant' }}
              />
            </Stack.Navigator>
          </View>
        </NavigationContainer>
      </View>
    );
  }
  
  // In debug mode, render the full diagnostic app
  return (
    <View style={[styles.container, { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }]}>
      <View style={styles.diagnosticHeader}>
        <Text style={styles.diagnosticText}>
          DEBUG MODE ACTIVE
        </Text>
      </View>
      
      <View style={styles.navigationContainer}>
        <NavigationContainer ref={navigationRef}>
          <View style={styles.navigationWrapper}>
            <Stack.Navigator 
              initialRouteName="Home"
              screenOptions={{
                cardStyle: { flex: 1 },
                headerStyle: {
                  backgroundColor: '#ffffff',
                },
                headerTintColor: '#000000',
              }}
            >
              <Stack.Screen 
                name="Home" 
                component={HomeScreen} 
                options={{ title: 'Carrelage Tile Assistant' }}
              />
            </Stack.Navigator>
          </View>
        </NavigationContainer>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: '#f8f9fa',
    minHeight: '100vh'
  },
  navigationContainer: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative'
  },
  navigationWrapper: {
    flex: 1,
    width: '100%',
    height: '100%',
    position: 'relative',
    backgroundColor: '#ffffff'
  },
  diagnosticHeader: {
    padding: 4,
    backgroundColor: '#ff9800',
    alignItems: 'center',
    width: '100%'
  },
  diagnosticText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: 'white'
  },
  toggleContainer: {
    padding: 12,
    backgroundColor: '#343a40',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#6c757d'
  },
  toggleTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    maxWidth: 500,
    marginVertical: 8
  },
  stateButton: {
    backgroundColor: '#6c757d',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center'
  },
  activeStateButton: {
    backgroundColor: '#007bff'
  },
  stateButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold'
  },
  navStateText: {
    padding: 8,
    backgroundColor: '#17a2b8',
    color: 'white',
    textAlign: 'center',
    fontWeight: 'bold'
  },
  header: {
    padding: 16,
    backgroundColor: '#4a6da7',
    alignItems: 'center'
  },
  headerText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white'
  },
  content: {
    flex: 1,
    padding: 16
  },
  navigationTestContainer: {
    backgroundColor: '#ffeb3b',
    padding: 16,
    borderRadius: 8,
    marginVertical: 16,
    borderWidth: 2,
    borderColor: '#f57f17',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 2
  },
  navigationTestTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#212121'
  },
  customButton: {
    backgroundColor: '#6200ee',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 12
  },
  customButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16
  },
  infoContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8
  },
  infoItem: {
    fontSize: 14,
    marginBottom: 4
  },
  errorContainer: {
    backgroundColor: '#f8d7da',
    borderColor: '#f5c6cb',
    borderWidth: 1,
    borderRadius: 4,
    padding: 12,
    marginTop: 8
  },
  errorTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#dc3545',
    marginTop: 12,
    marginBottom: 8
  },
  errorItem: {
    fontSize: 14,
    color: '#dc3545',
    marginBottom: 4
  },
  homeContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41
  },
  homeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16
  },
  counterText: {
    fontSize: 16,
    color: '#28a745'
  },
  footer: {
    padding: 16,
    backgroundColor: '#eaeaea',
    alignItems: 'center'
  },
  footerText: {
    fontSize: 14,
    color: '#212529'
  },
  componentContainer: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
    marginTop: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1
    },
    shadowOpacity: 0.2,
    shadowRadius: 1.41
  },
  buttonContainer: {
    marginTop: 16,
    marginBottom: 8
  },
  renderTracker: {
    position: 'absolute',
    bottom: 5,
    right: 5,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 4,
    borderRadius: 4,
  },
  renderTrackerText: {
    color: '#fff',
    fontSize: 10,
  },
  counterDisabled: {
    color: '#888',
    fontStyle: 'italic',
    marginVertical: 10,
  },
  basicScreenContainer: {
    flex: 1,
    padding: 16,
    backgroundColor: '#e9ecef'
  },
  emergencyNavContainer: {
    backgroundColor: '#ffc107',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    borderWidth: 2,
    borderColor: '#ff9800',
    width: '100%',
    maxWidth: 500,
  },
  emergencyNavTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
    textAlign: 'center',
  },
  emergencyNavDesc: {
    fontSize: 12,
    color: '#212121', 
    marginBottom: 8,
    textAlign: 'center',
  },
  emergencyButtonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  emergencyButton: {
    backgroundColor: '#28a745',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
  },
  emergencyButtonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  screenContainer: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  screenHeader: {
    padding: 16,
    backgroundColor: '#4a6da7',
    alignItems: 'center'
  },
  screenHeaderText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white'
  },
  screenContent: {
    flex: 1,
    padding: 16
  },
  backButton: {
    backgroundColor: 'transparent',
    border: 'none',
    padding: 0,
    marginRight: 16
  },
  backButtonText: {
    fontSize: 18,
    color: 'white',
    cursor: 'pointer'
  },
  screen: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white'
  },
  paragraph: {
    fontSize: 16,
    color: '#333',
    marginBottom: 24,
  },
  navigationButtonContainer: {
    marginVertical: 16,
  },
});

export default SimpleDiagnosticApp; 