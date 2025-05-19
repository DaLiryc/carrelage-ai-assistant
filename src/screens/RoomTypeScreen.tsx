/**
 * RoomTypeScreen.tsx
 * Screen for selecting the room type for a new project.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';

const RoomTypeScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select Room Type</Text>
      <Button mode="contained" onPress={() => {}} style={styles.button}>
        Rectangular
      </Button>
      <Button mode="contained" onPress={() => {}} style={styles.button}>
        L-Shaped
      </Button>
      <Button mode="contained" onPress={() => {}} style={styles.button}>
        U-Shaped
      </Button>
      <Button mode="contained" onPress={() => {}} style={styles.button}>
        Custom
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default RoomTypeScreen; 