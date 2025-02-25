import React from 'react';
import { AppRegistry, Text, View, StyleSheet } from 'react-native';
import App from './App';

// Simple test component to verify React Native Web is working
const TestComponent = () => (
  <View style={styles.container}>
    <Text style={styles.text}>Testing React Native Web Setup</Text>
    <Text style={styles.subText}>If you can see this, the basic setup is working!</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5FCFF',
  },
  text: {
    fontSize: 20,
    textAlign: 'center',
    margin: 10,
    fontWeight: 'bold',
  },
  subText: {
    textAlign: 'center',
    color: '#333333',
    marginBottom: 5,
  },
});

// Comment out the main app registration and use the test component instead
// AppRegistry.registerComponent('CarrelageAIAssistant', () => App);
AppRegistry.registerComponent('CarrelageAIAssistant', () => TestComponent);

AppRegistry.runApplication('CarrelageAIAssistant', {
  rootTag: document.getElementById('root'),
}); 