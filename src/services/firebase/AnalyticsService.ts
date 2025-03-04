import { Platform } from 'react-native';

// Define a type for our analytics instance
type AnalyticsInstance = any; // Using any as a fallback since the Firebase types are causing issues

// Firebase analytics initialization logic
let analyticsInstance: AnalyticsInstance = null;

// Initialize analytics based on platform
export const initializeAnalytics = async (): Promise<AnalyticsInstance | null> => {
  // Only initialize in web environment for now
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    try {
      // Import Firebase app instance
      const { app } = await import('./webConfig');
      // Dynamically import Firebase analytics
      const { getAnalytics, logEvent } = await import('firebase/analytics');
      
      // Initialize analytics with type assertion to avoid type conflicts
      analyticsInstance = getAnalytics(app as any);
      console.log('Firebase Analytics initialized successfully');
      
      // Log app_init event
      logEvent(analyticsInstance, 'app_init', {
        platform: 'web',
        timestamp: new Date().toISOString()
      });
      
      return analyticsInstance;
    } catch (error) {
      console.error('Error initializing Firebase Analytics:', error);
      return null;
    }
  }
  
  // For non-web platforms, we will implement later
  return null;
};

// Log analytics event
export const logAnalyticsEvent = async (eventName: string, eventParams: Record<string, any> = {}): Promise<boolean> => {
  if (!analyticsInstance && Platform.OS === 'web') {
    // Try to initialize if not done yet
    await initializeAnalytics();
  }
  
  if (analyticsInstance) {
    try {
      const { logEvent } = await import('firebase/analytics');
      logEvent(analyticsInstance, eventName, eventParams);
      return true;
    } catch (error) {
      console.error(`Error logging event ${eventName}:`, error);
      return false;
    }
  }
  
  return false;
};

// Set user properties for analytics
export const setUserProperties = async (properties: Record<string, any>): Promise<boolean> => {
  if (!analyticsInstance && Platform.OS === 'web') {
    // Try to initialize if not done yet
    await initializeAnalytics();
  }
  
  if (analyticsInstance) {
    try {
      const { setUserProperties } = await import('firebase/analytics');
      setUserProperties(analyticsInstance, properties);
      return true;
    } catch (error) {
      console.error('Error setting user properties:', error);
      return false;
    }
  }
  
  return false;
};

// Set current screen
export const setCurrentScreen = async (screenName: string): Promise<boolean> => {
  if (!analyticsInstance && Platform.OS === 'web') {
    // Try to initialize if not done yet
    await initializeAnalytics();
  }
  
  if (analyticsInstance) {
    try {
      const { logEvent } = await import('firebase/analytics');
      logEvent(analyticsInstance, 'screen_view', {
        firebase_screen: screenName,
        firebase_screen_class: screenName
      });
      return true;
    } catch (error) {
      console.error(`Error setting current screen to ${screenName}:`, error);
      return false;
    }
  }
  
  return false;
}; 