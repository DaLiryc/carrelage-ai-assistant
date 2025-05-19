/**
 * RoomDimensionsScreen.tsx
 * Screen for entering room dimensions.
 */
import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';

const RoomDimensionsScreen: React.FC = () => {
  const [width, setWidth] = useState('');
  const [length, setLength] = useState('');

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Enter Room Dimensions</Text>
      <TextInput
        label="Width (meters)"
        value={width}
        onChangeText={setWidth}
        keyboardType="numeric"
        testID="width-input"
        style={styles.input}
      />
      <TextInput
        label="Length (meters)"
        value={length}
        onChangeText={setLength}
        keyboardType="numeric"
        testID="length-input"
        style={styles.input}
      />
      <Button mode="contained" onPress={() => {}} style={styles.button}>
        Next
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
  input: {
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default RoomDimensionsScreen; 