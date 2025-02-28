import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, TextInput, IconButton } from 'react-native-paper';
import theme from '../../utils/theme';

interface MeasurementScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
  };
}

interface RoomMeasurement {
  width: string;
  length: string;
  height: string;
}

const MeasurementScreen = ({ navigation }: MeasurementScreenProps) => {
  const [measurements, setMeasurements] = useState<RoomMeasurement>({
    width: '',
    length: '',
    height: '',
  });

  const handleMeasurementChange = (field: keyof RoomMeasurement, value: string) => {
    setMeasurements(prev => ({
      ...prev,
      [field]: value.replace(/[^0-9.]/g, ''),
    }));
  };

  const handleNext = () => {
    // Validate measurements
    const { width, length, height } = measurements;
    if (!width || !length || !height) {
      // Show error
      return;
    }

    // Convert to numbers and validate
    const numWidth = parseFloat(width);
    const numLength = parseFloat(length);
    const numHeight = parseFloat(height);

    if (isNaN(numWidth) || isNaN(numLength) || isNaN(numHeight)) {
      // Show error
      return;
    }

    // Navigate to tile configuration with measurements
    navigation.navigate('TileConfig', {
      measurements: {
        width: numWidth,
        length: numLength,
        height: numHeight,
      },
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Room Measurements</Text>
        <Text style={styles.subtitle}>
          Enter the dimensions of your room in meters
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            label="Room Width"
            value={measurements.width}
            onChangeText={(value) => handleMeasurementChange('width', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="m" />}
          />

          <TextInput
            label="Room Length"
            value={measurements.length}
            onChangeText={(value) => handleMeasurementChange('length', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="m" />}
          />

          <TextInput
            label="Room Height"
            value={measurements.height}
            onChangeText={(value) => handleMeasurementChange('height', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="m" />}
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.button}
            disabled={!measurements.width || !measurements.length || !measurements.height}
          >
            Next: Tile Configuration
          </Button>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  content: {
    padding: theme.spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.md,
  },
  subtitle: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.xl,
  },
  inputContainer: {
    marginBottom: theme.spacing.xl,
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  button: {
    width: '100%',
    maxWidth: 300,
  },
});

export default MeasurementScreen; 