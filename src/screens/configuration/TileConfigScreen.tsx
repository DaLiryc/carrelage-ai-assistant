import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, TextInput, SegmentedButtons } from 'react-native-paper';
import theme from '../../utils/theme';

interface TileConfigScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
  };
  route: {
    params: {
      measurements: {
        width: number;
        length: number;
        height: number;
      };
    };
  };
}

interface TileConfig {
  width: string;
  height: string;
  thickness: string;
  spacing: string;
  pattern: 'grid' | 'brick' | 'diagonal';
}

const TileConfigScreen = ({ navigation, route }: TileConfigScreenProps) => {
  const [config, setConfig] = useState<TileConfig>({
    width: '',
    height: '',
    thickness: '',
    spacing: '2',
    pattern: 'grid',
  });

  const handleConfigChange = (field: keyof TileConfig, value: string) => {
    setConfig(prev => ({
      ...prev,
      [field]: field === 'pattern' ? value : value.replace(/[^0-9.]/g, ''),
    }));
  };

  const handleNext = () => {
    // Validate config
    const { width, height, thickness, spacing } = config;
    if (!width || !height || !thickness) {
      // Show error
      return;
    }

    // Convert to numbers and validate
    const numWidth = parseFloat(width);
    const numHeight = parseFloat(height);
    const numThickness = parseFloat(thickness);
    const numSpacing = parseFloat(spacing);

    if (isNaN(numWidth) || isNaN(numHeight) || isNaN(numThickness) || isNaN(numSpacing)) {
      // Show error
      return;
    }

    // Navigate to preview with measurements and tile config
    navigation.navigate('Preview', {
      measurements: route.params.measurements,
      tileConfig: {
        width: numWidth,
        height: numHeight,
        thickness: numThickness,
        spacing: numSpacing,
        pattern: config.pattern,
      },
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Tile Configuration</Text>
        <Text style={styles.subtitle}>
          Enter the dimensions of your tiles in centimeters
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            label="Tile Width"
            value={config.width}
            onChangeText={(value) => handleConfigChange('width', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="cm" />}
          />

          <TextInput
            label="Tile Height"
            value={config.height}
            onChangeText={(value) => handleConfigChange('height', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="cm" />}
          />

          <TextInput
            label="Tile Thickness"
            value={config.thickness}
            onChangeText={(value) => handleConfigChange('thickness', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="cm" />}
          />

          <TextInput
            label="Grout Spacing"
            value={config.spacing}
            onChangeText={(value) => handleConfigChange('spacing', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="mm" />}
          />
        </View>

        <View style={styles.patternContainer}>
          <Text style={styles.patternTitle}>Tile Pattern</Text>
          <SegmentedButtons
            value={config.pattern}
            onValueChange={(value) => handleConfigChange('pattern', value)}
            buttons={[
              { value: 'grid', label: 'Grid' },
              { value: 'brick', label: 'Brick' },
              { value: 'diagonal', label: 'Diagonal' },
            ]}
          />
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.button}
            disabled={!config.width || !config.height || !config.thickness}
          >
            Next: Preview Layout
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
  patternContainer: {
    marginBottom: theme.spacing.xl,
  },
  patternTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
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

export default TileConfigScreen; 