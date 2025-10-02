import React from 'react';
import { View, StyleSheet } from 'react-native';
import { TextInput, Title, HelperText } from 'react-native-paper';

interface TileSizeInputProps {
  width: string;
  height: string;
  onWidthChange: (width: string) => void;
  onHeightChange: (height: string) => void;
  error?: string;
}

const TileSizeInput: React.FC<TileSizeInputProps> = ({
  width,
  height,
  onWidthChange,
  onHeightChange,
  error,
}) => {
  const validateNumber = (value: string) => {
    return /^\d*\.?\d*$/.test(value);
  };

  const handleWidthChange = (text: string) => {
    if (validateNumber(text) || text === '') {
      onWidthChange(text);
    }
  };

  const handleHeightChange = (text: string) => {
    if (validateNumber(text) || text === '') {
      onHeightChange(text);
    }
  };

  return (
    <View style={styles.container}>
      <Title style={styles.title}>Tile Size</Title>
      <View style={styles.inputContainer}>
        <View style={styles.inputWrapper}>
          <TextInput
            label="Width (cm)"
            value={width}
            onChangeText={handleWidthChange}
            keyboardType="decimal-pad"
            style={styles.input}
            error={!!error}
            mode="outlined"
          />
        </View>
        <View style={styles.inputWrapper}>
          <TextInput
            label="Height (cm)"
            value={height}
            onChangeText={handleHeightChange}
            keyboardType="decimal-pad"
            style={styles.input}
            error={!!error}
            mode="outlined"
          />
        </View>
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
    flexDirection: 'row',
    gap: 16,
  },
  inputWrapper: {
    flex: 1,
  },
  input: {
    backgroundColor: 'transparent',
  },
});

export default TileSizeInput; 