import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Title, HelperText } from 'react-native-paper';
import Slider from '@react-native-community/slider';

interface GroutWidthInputProps {
  width: string;
  onWidthChange: (width: string) => void;
  error?: string;
}

const GroutWidthInput: React.FC<GroutWidthInputProps> = ({
  width,
  onWidthChange,
  error,
}) => {
  const validateNumber = (value: string) => {
    return /^\d*\.?\d*$/.test(value);
  };

  const handleTextChange = (text: string) => {
    if (validateNumber(text) || text === '') {
      onWidthChange(text);
    }
  };

  const handleSliderChange = (value: number) => {
    onWidthChange(value.toFixed(1));
  };

  const numericWidth = parseFloat(width) || 0;

  return (
    <View style={styles.container}>
      <Title style={styles.title}>Grout Width</Title>
      <View style={styles.inputContainer}>
        <TextInput
          label="Width (mm)"
          value={width}
          onChangeText={handleTextChange}
          keyboardType="decimal-pad"
          style={styles.input}
          error={!!error}
          mode="outlined"
        />
      </View>
      <Slider
        style={styles.slider}
        minimumValue={0}
        maximumValue={20}
        step={0.5}
        value={numericWidth}
        onValueChange={handleSliderChange}
        minimumTrackTintColor="#2196F3"
        maximumTrackTintColor="#000000"
      />
      <View style={styles.sliderLabels}>
        <Title style={styles.sliderLabel}>0mm</Title>
        <Title style={styles.sliderLabel}>20mm</Title>
      </View>
      {error && (
        <HelperText type="error" visible={!!error}>
          {error}
        </HelperText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    marginBottom: 8,
  },
  inputContainer: {
    marginBottom: 16,
  },
  input: {
    backgroundColor: 'transparent',
  },
  slider: {
    height: 40,
  },
  sliderLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  sliderLabel: {
    fontSize: 12,
    color: '#666',
  },
});

export default GroutWidthInput; 