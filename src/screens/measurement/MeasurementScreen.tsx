/**
 * MeasurementScreen.tsx
 * Screen for taking room measurements and dimensions.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

const MeasurementScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Room Measurements</Text>
      <Text style={styles.subtitle}>Take measurements of your room</Text>

      <Button mode="contained" onPress={() => {}} style={styles.button}>
        Start Measuring
      </Button>
      <Button mode="outlined" onPress={() => {}} style={styles.button}>
        Manual Entry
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

export default MeasurementScreen;