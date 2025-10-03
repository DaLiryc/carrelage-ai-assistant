/**
 * TileConfigScreen.tsx
 * Screen for configuring tile settings and patterns.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

const TileConfigScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tile Configuration</Text>
      <Text style={styles.subtitle}>Configure your tile settings</Text>

      <Button mode="contained" onPress={() => {}} style={styles.button}>
        Tile Size
      </Button>
      <Button mode="outlined" onPress={() => {}} style={styles.button}>
        Pattern Selection
      </Button>
      <Button mode="outlined" onPress={() => {}} style={styles.button}>
        Color & Material
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 32,
    textAlign: 'center',
    opacity: 0.7,
  },
  button: {
    marginTop: 8,
    width: '80%',
  },
});

export default TileConfigScreen;