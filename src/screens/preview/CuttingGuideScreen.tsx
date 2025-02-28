import React from 'react';
import type { ReactElement } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, List } from 'react-native-paper';
import theme from '../../utils/theme';

interface Measurements {
  width: number;
  length: number;
  height: number;
}

interface TileConfig {
  width: number;
  height: number;
  thickness: number;
  spacing: number;
  pattern: 'grid' | 'brick' | 'diagonal';
}

interface RouteParams {
  measurements: Measurements;
  tileConfig: TileConfig;
}

interface CuttingGuideScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
  };
  route: {
    params: RouteParams;
  };
}

const CuttingGuideScreen = ({ navigation, route }: CuttingGuideScreenProps): ReactElement => {
  const { measurements, tileConfig } = route.params;

  // Calculate edge cuts needed
  const roomWidth = measurements.width * 100; // Convert to cm
  const roomLength = measurements.length * 100;
  
  const widthCuts = Math.ceil(roomWidth / tileConfig.width);
  const lengthCuts = Math.ceil(roomLength / tileConfig.height);
  
  const lastWidthCut = roomWidth % tileConfig.width;
  const lastLengthCut = roomLength % tileConfig.height;

  const handleNext = () => {
    navigation.navigate('MaterialEstimate', {
      measurements,
      tileConfig,
    });
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Cutting Guide</Text>
        
        <View style={styles.infoContainer}>
          <Text style={styles.subtitle}>Room Dimensions</Text>
          <Text style={styles.info}>Width: {measurements.width}m ({roomWidth}cm)</Text>
          <Text style={styles.info}>Length: {measurements.length}m ({roomLength}cm)</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.subtitle}>Tile Dimensions</Text>
          <Text style={styles.info}>Width: {tileConfig.width}cm</Text>
          <Text style={styles.info}>Height: {tileConfig.height}cm</Text>
        </View>

        <View style={styles.infoContainer}>
          <Text style={styles.subtitle}>Cutting Instructions</Text>
          
          <List.Section>
            <List.Subheader>Width-wise Cuts</List.Subheader>
            <List.Item
              title={`Number of full tiles: ${widthCuts - 1}`}
              description={`Full tile width: ${tileConfig.width}cm`}
            />
            {lastWidthCut > 0 && (
              <List.Item
                title="Edge cut needed"
                description={`Cut tile to ${lastWidthCut.toFixed(1)}cm`}
              />
            )}

            <List.Subheader>Length-wise Cuts</List.Subheader>
            <List.Item
              title={`Number of full tiles: ${lengthCuts - 1}`}
              description={`Full tile height: ${tileConfig.height}cm`}
            />
            {lastLengthCut > 0 && (
              <List.Item
                title="Edge cut needed"
                description={`Cut tile to ${lastLengthCut.toFixed(1)}cm`}
              />
            )}

            {tileConfig.pattern === 'diagonal' && (
              <>
                <List.Subheader>Diagonal Cuts</List.Subheader>
                <List.Item
                  title="Corner cuts needed"
                  description="Cut tiles at 45° angle for corners"
                />
              </>
            )}

            {tileConfig.pattern === 'brick' && (
              <>
                <List.Subheader>Brick Pattern Cuts</List.Subheader>
                <List.Item
                  title="Half tiles needed"
                  description="Cut tiles in half for alternating rows"
                />
              </>
            )}
          </List.Section>
        </View>

        <View style={styles.warningContainer}>
          <Text style={styles.warningTitle}>Safety Reminders</Text>
          <Text style={styles.warningText}>• Always wear safety glasses and gloves</Text>
          <Text style={styles.warningText}>• Use appropriate tile cutting tools</Text>
          <Text style={styles.warningText}>• Work in a well-ventilated area</Text>
          <Text style={styles.warningText}>• Keep work area clean and organized</Text>
        </View>

        <View style={styles.buttonContainer}>
          <Button
            mode="contained"
            onPress={handleNext}
            style={styles.button}
          >
            Next: Material Estimate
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
    marginBottom: theme.spacing.xl,
  },
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  infoContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    elevation: 2,
  },
  info: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  warningContainer: {
    backgroundColor: '#fff3e0',
    borderRadius: theme.roundness,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e65100',
    marginBottom: theme.spacing.md,
  },
  warningText: {
    fontSize: 16,
    color: '#e65100',
    marginBottom: theme.spacing.sm,
  },
  buttonContainer: {
    alignItems: 'center',
  },
  button: {
    width: '100%',
    maxWidth: 300,
  },
});

export default CuttingGuideScreen; 