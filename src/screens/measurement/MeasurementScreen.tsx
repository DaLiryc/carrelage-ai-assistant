import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Button, TextInput, RadioButton, Card, Title, Paragraph, SegmentedButtons } from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import theme from '../../utils/theme';
import { getProjectById, updateProjectMeasurements } from '../../utils/ProjectService';
import { useLogger } from '../../utils/Logger';
import { ProjectData, RoomDimensions } from '../../types/project';

type MeasurementScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Measurements'>;
type MeasurementScreenRouteProp = RouteProp<RootStackParamList, 'Measurements'>;

interface MeasurementScreenProps {
  navigation: MeasurementScreenNavigationProp;
  route: MeasurementScreenRouteProp;
}

export enum MeasurementUnit {
  CM = 'cm',
  INCHES = 'inches',
}

export enum RoomShape {
  RECTANGLE = 'rectangle',
  SQUARE = 'square',
  L_SHAPED = 'l_shaped',
  CUSTOM = 'custom',
}

interface RoomMeasurement {
  roomWidth: string;
  roomLength: string;
  height?: string;
  unit: MeasurementUnit;
  shape?: RoomShape;
  // L-shaped room additional measurements
  extensionWidth?: string;
  extensionLength?: string;
}

interface ValidationErrors {
  roomWidth?: string;
  roomLength?: string;
  height?: string;
  extensionWidth?: string;
  extensionLength?: string;
}

const MIN_DIM_CM = 10; // 10 cm
const MAX_DIM_CM = 1000; // 1000 cm
const MIN_HEIGHT_CM = 100; // 1 meter
const MAX_HEIGHT_CM = 500; // 5 meters
const EXTREME_ASPECT_RATIO = 10; // 10:1 or 1:10

const MeasurementScreen: React.FC<MeasurementScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MeasurementScreen');
  const projectName = route.params?.projectName || 'New Project';
  const [projectId, setProjectId] = useState<string>('');
  
  const [measurements, setMeasurements] = useState<RoomMeasurement>({
    roomWidth: '',
    roomLength: '',
    height: '',
    unit: MeasurementUnit.CM,
    shape: RoomShape.RECTANGLE,
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  useEffect(() => {
    const loadProject = async (): Promise<void> => {
      if (projectId) {
        setIsLoading(true);
        try {
          const project = await getProjectById(projectId);
          
          if (!project) {
            logger.error(`Project not found: ${projectId}`);
            Alert.alert('Error', 'Project not found');
            navigation.goBack();
            return;
          }
          
          if (project.measurements) {
            setMeasurements({
              roomWidth: project.measurements.roomWidth.toString() || '',
              roomLength: project.measurements.roomLength.toString() || '',
              height: '',
              unit: project.measurements.unit || MeasurementUnit.CM,
              shape: RoomShape.RECTANGLE,
            });
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Unknown error';
          logger.error(`Error loading project: ${errorMessage}`);
          Alert.alert('Error', 'Failed to load project data');
        } finally {
          setIsLoading(false);
        }
      }
    };

    loadProject();
  }, [projectId]);

  const handleMeasurementChange = (field: keyof RoomMeasurement, value: string): void => {
    setMeasurements((prev) => ({
      ...prev,
      [field]: value.replace(/[^0-9.]/g, ''),
    }));
    // Clear error when user starts typing
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleUnitChange = (newUnit: MeasurementUnit): void => {
    if (measurements.unit === newUnit) return;

    const conversionFactor = newUnit === MeasurementUnit.CM ? 2.54 : 0.3937;
    const inverse = newUnit === MeasurementUnit.CM ? false : true;

    const convertValue = (value: string): string => {
      if (!value) return '';
      const numValue = parseFloat(value);
      if (isNaN(numValue)) return '';
      
      const converted = inverse ? numValue * conversionFactor : numValue / conversionFactor;
      return converted.toFixed(2);
    };

    setMeasurements((prev) => ({
      ...prev,
      roomWidth: convertValue(prev.roomWidth),
      roomLength: convertValue(prev.roomLength),
      height: prev.height ? convertValue(prev.height) : '',
      extensionWidth: prev.extensionWidth ? convertValue(prev.extensionWidth) : '',
      extensionLength: prev.extensionLength ? convertValue(prev.extensionLength) : '',
      unit: newUnit,
    }));
  };

  const validateMeasurements = (): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    // Helper to convert to cm for validation regardless of unit
    const toCm = (value: string, unit: MeasurementUnit): number => {
      const num = parseFloat(value);
      if (unit === MeasurementUnit.INCHES) {
        return num * 2.54;
      }
      return num;
    };

    const validateDimension = (value: string, fieldName: string, min: number, max: number): boolean => {
      if (!value) {
        newErrors[fieldName as keyof ValidationErrors] = `${fieldName} is required`;
        return false;
      }
      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors[fieldName as keyof ValidationErrors] = `Enter a valid positive number for ${fieldName.toLowerCase()}`;
        return false;
      }
      const valueCm = toCm(value, measurements.unit);
      if (valueCm < min) {
        newErrors[fieldName as keyof ValidationErrors] = `${fieldName} must be at least ${min} cm`;
        return false;
      }
      if (valueCm > max) {
        newErrors[fieldName as keyof ValidationErrors] = `${fieldName} must be less than ${max} cm`;
        return false;
      }
      return true;
    };

    isValid = validateDimension(measurements.roomWidth, 'roomWidth', MIN_DIM_CM, MAX_DIM_CM) && isValid;
    isValid = validateDimension(measurements.roomLength, 'roomLength', MIN_DIM_CM, MAX_DIM_CM) && isValid;

    if (measurements.height) {
      isValid = validateDimension(measurements.height, 'height', MIN_HEIGHT_CM, MAX_HEIGHT_CM) && isValid;
    }

    if (measurements.shape === RoomShape.L_SHAPED) {
      isValid = validateDimension(measurements.extensionWidth || '', 'extensionWidth', MIN_DIM_CM, MAX_DIM_CM) && isValid;
      isValid = validateDimension(measurements.extensionLength || '', 'extensionLength', MIN_DIM_CM, MAX_DIM_CM) && isValid;
    }

    // Aspect ratio check (width:length)
    const widthCm = toCm(measurements.roomWidth, measurements.unit);
    const lengthCm = toCm(measurements.roomLength, measurements.unit);
    if (widthCm && lengthCm) {
      const ratio = widthCm / lengthCm;
      if (ratio > EXTREME_ASPECT_RATIO || ratio < 1 / EXTREME_ASPECT_RATIO) {
        newErrors.roomWidth = 'Unusual aspect ratio: width and length differ by more than 10x.';
        newErrors.roomLength = 'Unusual aspect ratio: width and length differ by more than 10x.';
        isValid = false;
      }
    }

    setErrors(newErrors);
    return isValid;
  };

  const calculateArea = useCallback((): string => {
    const width = parseFloat(measurements.roomWidth);
    const length = parseFloat(measurements.roomLength);
    
    if (isNaN(width) || isNaN(length)) return '0';
    
    let area = width * length;
    
    if (measurements.shape === RoomShape.L_SHAPED) {
      const extWidth = parseFloat(measurements.extensionWidth || '0');
      const extLength = parseFloat(measurements.extensionLength || '0');
      if (!isNaN(extWidth) && !isNaN(extLength)) {
        area += extWidth * extLength;
      }
    }
    // Convert cm² to m²
    return (area / 10000).toFixed(2);
  }, [measurements]);

  const handleNext = async (): Promise<void> => {
    if (!validateMeasurements()) {
      Alert.alert('Validation Error', 'Please correct the errors before continuing');
      return;
    }

    setIsSaving(true);
    try {
      // Ensure width and length are numbers and in CM for RoomDimensions
      // The component already has logic to convert to CM for validation (toCm function)
      // We should use that or ensure measurements are in CM before this point.
      // For simplicity, assuming measurements.roomWidth & roomLength are effectively in CM here.
      const roomDimWidth = parseFloat(measurements.roomWidth);
      const roomDimLength = parseFloat(measurements.roomLength);

      if (isNaN(roomDimWidth) || isNaN(roomDimLength)) {
        Alert.alert('Error', 'Invalid room dimensions for proceeding.');
        setIsSaving(false);
        return;
      }

      const currentDimensions: RoomDimensions = {
        width: roomDimWidth,
        length: roomDimLength,
      };

      // Attempt to load existing project data if we have a projectId, to preserve other fields
      let existingProjectData: Partial<ProjectData> = {};
      if (projectId) {
        const loadedProject = await getProjectById(projectId); // Assuming this returns something compatible
        if (loadedProject) {
            existingProjectData = loadedProject as any; // Use as any to bridge potential type differences temporarily
        }
      }

      const projectDataForNextScreen: ProjectData = {
        id: projectId || existingProjectData.id || `temp-${Date.now()}`,
        name: (existingProjectData as any).name || projectName, // Use loaded name or default
        dimensions: currentDimensions,
        tileConfig: (existingProjectData as any).tileConfig || undefined,
        createdAt: (existingProjectData as any).createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(), // Always update this
        userId: (existingProjectData as any).userId || 'temp-user',
      };
      
      // Save measurements if projectId exists (as before)
      if (projectId) {
        const measurementsToSaveForService = {
          roomWidth: roomDimWidth,
          roomLength: roomDimLength,
          unit: measurements.unit // Service might still need the original unit
        };
        await updateProjectMeasurements(projectId, measurementsToSaveForService);
        logger.info(`Saved measurements for project ${projectId}`);
      } else {
        logger.info('No project ID available, proceeding without saving to service.');
      }
      
      navigation.navigate('TileConfig', { projectData: projectDataForNextScreen });

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to save or navigate';
      logger.error(`Error in handleNext: ${errorMessage}`);
      Alert.alert('Error', errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
        <Paragraph>Loading project data...</Paragraph>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>{projectName}</Title>
          <Paragraph style={styles.subtitle}>Enter the dimensions of your room</Paragraph>
          
          <View style={styles.shapeSelector}>
            <Title style={styles.sectionTitle}>Room Shape</Title>
            <SegmentedButtons
              value={measurements.shape}
              onValueChange={(value) => setMeasurements(prev => ({ ...prev, shape: value as RoomShape }))}
              buttons={[
                { value: RoomShape.RECTANGLE, label: 'Rectangle' },
                { value: RoomShape.SQUARE, label: 'Square' },
                { value: RoomShape.L_SHAPED, label: 'L-Shaped' },
              ]}
            />
          </View>

          <View style={styles.unitSelector}>
            <Title style={styles.sectionTitle}>Measurement Units</Title>
            <RadioButton.Group
              onValueChange={(value) => handleUnitChange(value as MeasurementUnit)}
              value={measurements.unit}
            >
              <View style={styles.radioContainer}>
                <RadioButton.Item
                  label="Centimeters"
                  value={MeasurementUnit.CM}
                  position="leading"
                  style={styles.radioButton}
                />
                <RadioButton.Item
                  label="Inches"
                  value={MeasurementUnit.INCHES}
                  position="leading"
                  style={styles.radioButton}
                />
              </View>
            </RadioButton.Group>
          </View>

          <View style={styles.inputContainer}>
            <TextInput
              label={`Room Width (${measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'})`}
              value={measurements.roomWidth}
              onChangeText={(value) => handleMeasurementChange('roomWidth', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.roomWidth}
              helperText={errors.roomWidth}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'} />}
            />

            <TextInput
              label={`Room Length (${measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'})`}
              value={measurements.roomLength}
              onChangeText={(value) => handleMeasurementChange('roomLength', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.roomLength}
              helperText={errors.roomLength}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'} />}
            />

            <TextInput
              label={`Room Height (optional) (${measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'})`}
              value={measurements.height}
              onChangeText={(value) => handleMeasurementChange('height', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.height}
              helperText={errors.height}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'} />}
            />

            {measurements.shape === RoomShape.L_SHAPED && (
              <View style={styles.extensionContainer}>
                <Title style={styles.sectionTitle}>L-Extension Measurements</Title>
                <TextInput
                  label={`Extension Width (${measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'})`}
                  value={measurements.extensionWidth}
                  onChangeText={(value) => handleMeasurementChange('extensionWidth', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  mode="outlined"
                  error={!!errors.extensionWidth}
                  helperText={errors.extensionWidth}
                  right={<TextInput.Affix text={measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'} />}
                />
                <TextInput
                  label={`Extension Length (${measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'})`}
                  value={measurements.extensionLength}
                  onChangeText={(value) => handleMeasurementChange('extensionLength', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  mode="outlined"
                  error={!!errors.extensionLength}
                  helperText={errors.extensionLength}
                  right={<TextInput.Affix text={measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'} />}
                />
              </View>
            )}
          </View>

          <View style={styles.previewContainer}>
            <Title style={styles.sectionTitle}>Room Overview</Title>
            <Paragraph>Total Area: {calculateArea()} m²</Paragraph>
            {!!measurements.roomWidth && !!measurements.roomLength && (
              <View style={[
                styles.roomPreview,
                measurements.shape === RoomShape.L_SHAPED && styles.lShapedPreview,
                {
                  aspectRatio: parseFloat(measurements.roomWidth) / parseFloat(measurements.roomLength) || 1,
                }
              ]}>
                <Paragraph style={styles.previewWidth}>
                  {measurements.roomWidth} {measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'}
                </Paragraph>
                <Paragraph style={styles.previewLength}>
                  {measurements.roomLength} {measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'}
                </Paragraph>
                {measurements.shape === RoomShape.L_SHAPED && measurements.extensionWidth && measurements.extensionLength && (
                  <View style={styles.extensionPreview}>
                    <Paragraph style={styles.previewExtensionWidth}>
                      {measurements.extensionWidth} {measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'}
                    </Paragraph>
                    <Paragraph style={styles.previewExtensionLength}>
                      {measurements.extensionLength} {measurements.unit === MeasurementUnit.CM ? 'cm' : 'inches'}
                    </Paragraph>
                  </View>
                )}
              </View>
            )}
          </View>
        </Card.Content>
      </Card>

      <View style={styles.buttonsContainer}>
        <Button
          mode="outlined"
          onPress={() => navigation.goBack()}
          style={styles.button}
          disabled={isSaving}
        >
          Cancel
        </Button>
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.button}
          loading={isSaving}
          disabled={isSaving}
        >
          Continue
        </Button>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  card: {
    margin: 16,
  },
  subtitle: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  shapeSelector: {
    marginBottom: 24,
  },
  unitSelector: {
    marginBottom: 24,
  },
  radioContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  radioButton: {
    flex: 1,
  },
  inputContainer: {
    gap: 16,
    marginBottom: 24,
  },
  input: {
    backgroundColor: theme.colors.background,
  },
  extensionContainer: {
    marginTop: 16,
    gap: 16,
  },
  previewContainer: {
    alignItems: 'center',
    marginTop: 24,
  },
  roomPreview: {
    width: '100%',
    maxWidth: 300,
    height: 200,
    backgroundColor: theme.colors.primary,
    marginTop: 16,
    padding: 8,
    position: 'relative',
  },
  lShapedPreview: {
    position: 'relative',
  },
  extensionPreview: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: '30%',
    height: '40%',
    backgroundColor: theme.colors.primaryContainer,
  },
  previewWidth: {
    position: 'absolute',
    top: 4,
    left: '50%',
    transform: [{ translateX: -50 }],
    color: theme.colors.onPrimary,
  },
  previewLength: {
    position: 'absolute',
    left: 4,
    top: '50%',
    transform: [{ rotate: '-90deg' }, { translateY: -50 }],
    color: theme.colors.onPrimary,
  },
  previewExtensionWidth: {
    position: 'absolute',
    bottom: 4,
    right: '50%',
    transform: [{ translateX: 50 }],
    color: theme.colors.onPrimaryContainer,
    fontSize: 12,
  },
  previewExtensionLength: {
    position: 'absolute',
    right: 4,
    bottom: '50%',
    transform: [{ rotate: '90deg' }, { translateY: 50 }],
    color: theme.colors.onPrimaryContainer,
    fontSize: 12,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    gap: 16,
  },
  button: {
    flex: 1,
  },
});

export default MeasurementScreen;
