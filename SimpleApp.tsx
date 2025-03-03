import React from 'react';
import { View, StyleSheet, SafeAreaView } from 'react-native';
import { Provider as PaperProvider } from 'react-native-paper';
import HomeScreen from './src/screens/HomeScreen';
import theme from './src/utils/theme';

/**
 * A simplified app component that just renders the HomeScreen
 * without all the navigation and other complexity
 */
const SimpleApp = () => {
  return (
    <PaperProvider theme={theme}>
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <HomeScreen navigation={{
            navigate: (screen, params) => {
              console.log(`Navigate to ${screen} with params:`, params);
            }
          }} />
        </View>
      </SafeAreaView>
    </PaperProvider>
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
