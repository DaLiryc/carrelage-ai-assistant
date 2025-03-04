import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Button, TextInput, IconButton, RadioButton, Card, Title, Paragraph } from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import theme from '../../utils/theme';
import { getProjectById, updateProjectMeasurements } from '../../utils/ProjectService';
import { useLogger } from '../../utils/Logger';

// Define the navigation parameter types
type RootStackParamList = {
  Home: undefined;
  ProjectDetail: { projectId: string };
  TileConfig: { projectId: string };
  Measurement: { projectId: string };
};

type MeasurementScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Measurement'>;
type MeasurementScreenRouteProp = RouteProp<RootStackParamList, 'Measurement'>;

interface MeasurementScreenProps {
  navigation: MeasurementScreenNavigationProp;
  route: MeasurementScreenRouteProp;
}

// Define measurement units
export enum MeasurementUnit {
  METERS = 'meters',
  FEET = 'feet',
}

interface RoomMeasurement {
  width: string;
  length: string;
  height: string;
  unit: MeasurementUnit;
}

const MeasurementScreen: React.FC<MeasurementScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MeasurementScreen');
  const { projectId } = route.params;
  
  const [measurements, setMeasurements] = useState<RoomMeasurement>({
    width: '',
    length: '',
    height: '',
    unit: MeasurementUnit.METERS,
  });
  
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [projectName, setProjectName] = useState<string>('');

  useEffect(() => {
    const loadProject = async (): Promise<void> => {
      setIsLoading(true);
      try {
        if (!projectId) {
          logger.error('No project ID provided');
          Alert.alert('Error', 'No project ID provided');
          navigation.goBack();
          return;
        }

        const project = await getProjectById(projectId);
        
        if (!project) {
          logger.error(`Project not found: ${projectId}`);
          Alert.alert('Error', 'Project not found');
          navigation.goBack();
          return;
        }

        setProjectName(project.name || 'Unnamed Project');
        
        // If project has existing measurements, load them
        if (project.measurements) {
          setMeasurements({
            width: project.measurements.width || '',
            length: project.measurements.length || '',
            height: project.measurements.height || '',
            unit: project.measurements.unit || MeasurementUnit.METERS,
          });
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        logger.error(`Error loading project: ${errorMessage}`);
        Alert.alert('Error', 'Failed to load project data');
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [projectId]);

  const handleMeasurementChange = (field: keyof RoomMeasurement, value: string): void => {
    setMeasurements((prev: RoomMeasurement) => ({
      ...prev,
      [field]: value.replace(/[^0-9.]/g, ''),
    }));
  };

  const handleUnitChange = (newUnit: MeasurementUnit): void => {
    if (measurements.unit === newUnit) return;

    // Convert values when changing units
    const conversionFactor = newUnit === MeasurementUnit.METERS ? 0.3048 : 3.28084;
    const inverse = newUnit === MeasurementUnit.METERS ? false : true;

    const convertValue = (value: string): string => {
      if (!value) return '';
      const numValue = parseFloat(value);
      if (isNaN(numValue)) return '';
      
      const converted = inverse ? numValue * conversionFactor : numValue / conversionFactor;
      return converted.toFixed(2);
    };

    setMeasurements((prev: RoomMeasurement) => ({
      width: convertValue(prev.width),
      length: convertValue(prev.length),
      height: convertValue(prev.height),
      unit: newUnit,
    }));
  };

  const calculateArea = (): string => {
    const width = parseFloat(measurements.width);
    const length = parseFloat(measurements.length);
    
    if (isNaN(width) || isNaN(length)) return '0';
    
    const area = width * length;
    return area.toFixed(2);
  };

  const handleNext = async (): Promise<void> => {
    if (!measurements.width || !measurements.length) {
      Alert.alert('Missing Information', 'Please enter both width and length measurements');
      return;
    }

    setIsSaving(true);
    try {
      await updateProjectMeasurements(projectId, measurements);
      logger.info(`Saved measurements for project ${projectId}`);
      navigation.navigate('TileConfig', { projectId });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      logger.error(`Error saving measurements: ${errorMessage}`);
      Alert.alert('Error', 'Failed to save measurements');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Text style={styles.loadingText}>Loading project data...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>{projectName}</Title>
          <Paragraph style={styles.subtitle}>Enter the dimensions of your room</Paragraph>
          
          <View style={styles.unitSelector}>
            <Text style={styles.unitLabel}>Measurement Units:</Text>
            <RadioButton.Group
              onValueChange={(value) => handleUnitChange(value as MeasurementUnit)}
              value={measurements.unit}
            >
              <View style={styles.radioContainer}>
                <RadioButton.Item
                  label="Meters"
                  value={MeasurementUnit.METERS}
                  position="leading"
                  style={styles.radioButton}
                />
                <RadioButton.Item
                  label="Feet"
                  value={MeasurementUnit.FEET}
                  position="leading"
                  style={styles.radioButton}
                />
              </View>
            </RadioButton.Group>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              label={`Room Width (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
              value={measurements.width}
              onChangeText={(value: string) => handleMeasurementChange('width', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />

            <TextInput
              label={`Room Length (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
              value={measurements.length}
              onChangeText={(value: string) => handleMeasurementChange('length', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />

            <TextInput
              label={`Room Height (optional) (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
              value={measurements.height}
              onChangeText={(value: string) => handleMeasurementChange('height', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />
          </View>

          <View style={styles.previewContainer}>
            <Text style={styles.previewTitle}>Room Overview</Text>
            <View style={styles.previewInfo}>
              <Text>Total Area: {calculateArea()} {measurements.unit === MeasurementUnit.METERS ? 'm²' : 'ft²'}</Text>
              {!!measurements.width && !!measurements.length && (
                <View style={[
                  styles.roomPreview,
                  {
                    aspectRatio: parseFloat(measurements.width) / parseFloat(measurements.length) || 1,
                  }
                ]}>
                  <Text style={styles.previewWidth}>{measurements.width} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}</Text>
                  <Text style={styles.previewLength}>{measurements.length} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}</Text>
                </View>
              )}
            </View>
          </View>
        </Card.Content>
      </Card>

      <View style={styles.buttonsContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.button}
        >
          Back
        </Button>
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.button}
          loading={isSaving}
          disabled={!measurements.width || !measurements.length || isSaving}
        >
          Next: Tile Configuration
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: theme.themeColors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
  },
  card: {
    marginBottom: 16,
  },
  subtitle: {
    marginBottom: 16,
  },
  unitSelector: {
    marginVertical: 16,
  },
  unitLabel: {
    fontSize: 16,
    marginBottom: 8,
  },
  radioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  radioButton: {
    marginRight: 16,
  },
  inputContainer: {
    marginVertical: 8,
  },
  input: {
    marginBottom: 16,
    backgroundColor: 'white',
  },
  previewContainer: {
    marginTop: 16,
    padding: 16,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  previewTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  previewInfo: {
    alignItems: 'center',
  },
  roomPreview: {
    marginTop: 16,
    width: '80%',
    backgroundColor: theme.themeColors.surface,
    borderWidth: 2,
    borderColor: theme.colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 8,
    position: 'relative',
    minHeight: 100,
    maxHeight: 200,
  },
  previewWidth: {
    position: 'absolute',
    top: -20,
    textAlign: 'center',
  },
  previewLength: {
    position: 'absolute',
    right: -60,
    top: '50%',
    transform: [{ rotate: '90deg' }],
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  button: {
    flex: 1,
    marginHorizontal: 8,
  },
});

export default MeasurementScreen;
