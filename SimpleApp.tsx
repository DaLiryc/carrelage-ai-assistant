import React from 'react';
import { View, StyleSheet } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import HomeScreen from './src/screens/HomeScreen';
import theme from './src/utils/theme';
import { AuthProvider } from './src/contexts/AuthContext';

/**
 * A simplified app component that just renders the HomeScreen
 * without all the navigation and other complexity
 */
const SimpleApp = () => {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <View style={styles.container}>
          <View style={styles.content}>
            <HomeScreen navigation={{
              navigate: (screenName: string, screenParams: any) => {
                console.log(`Navigate to ${screenName} with params:`, screenParams);
              }
            }} />
          </View>
        </View>
      </AuthProvider>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    flex: 1,
  },
});

export default SimpleApp;
