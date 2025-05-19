/**
 * TileConfigScreen.tsx
 * Screen for configuring tile settings.
 */
import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Button, Text, TextInput } from 'react-native-paper';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { TileConfig, TilePattern } from '../types/tileConfig';
import PatternSelector from '../components/tile/PatternSelector';
import ColorPicker from '../components/tile/ColorPicker';
import TileSizeInput from '../components/tile/TileSizeInput';
import GroutWidthInput from '../components/tile/GroutWidthInput';

type Props = NativeStackScreenProps<RootStackParamList, 'TileConfig'>;

const TileConfigScreen: React.FC<Props> = ({ navigation }) => {
  const [config, setConfig] = useState<TileConfig>({
    pattern: 'grid',
    tileColor: '#FFFFFF',
    groutColor: '#CCCCCC',
    tileWidth: '',
    tileHeight: '',
    groutWidth: '3.0',
  });

  const [errors, setErrors] = useState({
    tileSize: '',
    groutWidth: '',
  });

  const validateConfig = (): boolean => {
    const newErrors = {
      tileSize: '',
      groutWidth: '',
    };

    if (!config.tileWidth || !config.tileHeight) {
      newErrors.tileSize = 'Please enter both width and height';
    } else if (
      parseFloat(config.tileWidth) <= 0 ||
      parseFloat(config.tileHeight) <= 0
    ) {
      newErrors.tileSize = 'Dimensions must be greater than 0';
    }

    if (!config.groutWidth) {
      newErrors.groutWidth = 'Please enter grout width';
    } else if (parseFloat(config.groutWidth) < 0) {
      newErrors.groutWidth = 'Grout width must be 0 or greater';
    }

    setErrors(newErrors);
    return !Object.values(newErrors).some(error => error !== '');
  };

  const handleNext = () => {
    if (validateConfig()) {
      navigation.navigate('Preview', { config });
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Configure Tile Settings</Text>
        <TextInput
          label="Tile Width (cm)"
          value={config.tileWidth}
          onChangeText={(tileWidth) => setConfig((prev) => ({ ...prev, tileWidth }))}
          keyboardType="numeric"
          testID="tile-width-input"
          style={styles.input}
        />
        <TextInput
          label="Tile Height (cm)"
          value={config.tileHeight}
          onChangeText={(tileHeight) => setConfig((prev) => ({ ...prev, tileHeight }))}
          keyboardType="numeric"
          testID="tile-height-input"
          style={styles.input}
        />
        <TextInput
          label="Grout Width (mm)"
          value={config.groutWidth}
          onChangeText={(groutWidth) => setConfig((prev) => ({ ...prev, groutWidth }))}
          keyboardType="numeric"
          style={styles.input}
        />
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.button}
        >
          Preview Layout
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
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

export default TileConfigScreen; 