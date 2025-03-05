import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ScrollView, Alert, ActivityIndicator, Platform } from 'react-native';
import { Button, TextInput, RadioButton, Card, Title, Paragraph, SegmentedButtons } from 'react-native-paper';
import { RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/types';
import theme from '../../utils/theme';
import { getProjectById, updateProjectMeasurements } from '../../utils/ProjectService';
import { useLogger } from '../../utils/Logger';

type MeasurementScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Measurement'>;
type MeasurementScreenRouteProp = RouteProp<RootStackParamList, 'Measurement'>;

interface MeasurementScreenProps {
  navigation: MeasurementScreenNavigationProp;
  route: MeasurementScreenRouteProp;
}

export enum MeasurementUnit {
  METERS = 'meters',
  FEET = 'feet',
}

export enum RoomShape {
  RECTANGLE = 'rectangle',
  SQUARE = 'square',
  L_SHAPED = 'l_shaped',
  CUSTOM = 'custom',
}

interface RoomMeasurement {
  width: string;
  length: string;
  height: string;
  unit: MeasurementUnit;
  shape: RoomShape;
  // L-shaped room additional measurements
  extensionWidth?: string;
  extensionLength?: string;
}

interface ValidationErrors {
  width?: string;
  length?: string;
  height?: string;
  extensionWidth?: string;
  extensionLength?: string;
}

const MeasurementScreen: React.FC<MeasurementScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MeasurementScreen');
  const { projectId } = route.params;
  
  const [measurements, setMeasurements] = useState<RoomMeasurement>({
    width: '',
    length: '',
    height: '',
    unit: MeasurementUnit.METERS,
    shape: RoomShape.RECTANGLE,
  });
  
  const [errors, setErrors] = useState<ValidationErrors>({});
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
        
        if (project.measurements) {
          setMeasurements({
            width: project.measurements.width || '',
            length: project.measurements.length || '',
            height: project.measurements.height || '',
            unit: project.measurements.unit || MeasurementUnit.METERS,
            shape: project.measurements.shape || RoomShape.RECTANGLE,
            extensionWidth: project.measurements.extensionWidth || '',
            extensionLength: project.measurements.extensionLength || '',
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
    setMeasurements((prev) => ({
      ...prev,
      [field]: value.replace(/[^0-9.]/g, ''),
    }));
    // Clear error when user starts typing
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleUnitChange = (newUnit: MeasurementUnit): void => {
    if (measurements.unit === newUnit) return;

    const conversionFactor = newUnit === MeasurementUnit.METERS ? 0.3048 : 3.28084;
    const inverse = newUnit === MeasurementUnit.METERS ? false : true;

    const convertValue = (value: string): string => {
      if (!value) return '';
      const numValue = parseFloat(value);
      if (isNaN(numValue)) return '';
      
      const converted = inverse ? numValue * conversionFactor : numValue / conversionFactor;
      return converted.toFixed(2);
    };

    setMeasurements((prev) => ({
      ...prev,
      width: convertValue(prev.width),
      length: convertValue(prev.length),
      height: convertValue(prev.height),
      extensionWidth: convertValue(prev.extensionWidth || ''),
      extensionLength: convertValue(prev.extensionLength || ''),
      unit: newUnit,
    }));
  };

  const validateMeasurements = (): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;

    const validateDimension = (value: string, fieldName: string): boolean => {
      if (!value) {
        newErrors[fieldName as keyof ValidationErrors] = `${fieldName} is required`;
        return false;
      }
      const numValue = parseFloat(value);
      if (isNaN(numValue) || numValue <= 0) {
        newErrors[fieldName as keyof ValidationErrors] = `Invalid ${fieldName.toLowerCase()}`;
        return false;
      }
      return true;
    };

    isValid = validateDimension(measurements.width, 'width') && isValid;
    isValid = validateDimension(measurements.length, 'length') && isValid;

    if (measurements.height) {
      isValid = validateDimension(measurements.height, 'height') && isValid;
    }

    if (measurements.shape === RoomShape.L_SHAPED) {
      isValid = validateDimension(measurements.extensionWidth || '', 'extensionWidth') && isValid;
      isValid = validateDimension(measurements.extensionLength || '', 'extensionLength') && isValid;
    }

    setErrors(newErrors);
    return isValid;
  };

  const calculateArea = useCallback((): string => {
    const width = parseFloat(measurements.width);
    const length = parseFloat(measurements.length);
    
    if (isNaN(width) || isNaN(length)) return '0';
    
    let area = width * length;
    
    if (measurements.shape === RoomShape.L_SHAPED) {
      const extWidth = parseFloat(measurements.extensionWidth || '0');
      const extLength = parseFloat(measurements.extensionLength || '0');
      if (!isNaN(extWidth) && !isNaN(extLength)) {
        area += extWidth * extLength;
      }
    }
    
    return area.toFixed(2);
  }, [measurements]);

  const handleNext = async (): Promise<void> => {
    if (!validateMeasurements()) {
      Alert.alert('Validation Error', 'Please correct the errors before continuing');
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
              onChangeText={(value) => handleMeasurementChange('width', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.width}
              helperText={errors.width}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />

            <TextInput
              label={`Room Length (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
              value={measurements.length}
              onChangeText={(value) => handleMeasurementChange('length', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.length}
              helperText={errors.length}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />

            <TextInput
              label={`Room Height (optional) (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
              value={measurements.height}
              onChangeText={(value) => handleMeasurementChange('height', value)}
              keyboardType="numeric"
              style={styles.input}
              mode="outlined"
              error={!!errors.height}
              helperText={errors.height}
              right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
            />

            {measurements.shape === RoomShape.L_SHAPED && (
              <View style={styles.extensionContainer}>
                <Title style={styles.sectionTitle}>L-Extension Measurements</Title>
                <TextInput
                  label={`Extension Width (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
                  value={measurements.extensionWidth}
                  onChangeText={(value) => handleMeasurementChange('extensionWidth', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  mode="outlined"
                  error={!!errors.extensionWidth}
                  helperText={errors.extensionWidth}
                  right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
                />
                <TextInput
                  label={`Extension Length (${measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'})`}
                  value={measurements.extensionLength}
                  onChangeText={(value) => handleMeasurementChange('extensionLength', value)}
                  keyboardType="numeric"
                  style={styles.input}
                  mode="outlined"
                  error={!!errors.extensionLength}
                  helperText={errors.extensionLength}
                  right={<TextInput.Affix text={measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'} />}
                />
              </View>
            )}
          </View>

          <View style={styles.previewContainer}>
            <Title style={styles.sectionTitle}>Room Overview</Title>
            <Paragraph>Total Area: {calculateArea()} {measurements.unit === MeasurementUnit.METERS ? 'm²' : 'ft²'}</Paragraph>
            {!!measurements.width && !!measurements.length && (
              <View style={[
                styles.roomPreview,
                measurements.shape === RoomShape.L_SHAPED && styles.lShapedPreview,
                {
                  aspectRatio: parseFloat(measurements.width) / parseFloat(measurements.length) || 1,
                }
              ]}>
                <Paragraph style={styles.previewWidth}>
                  {measurements.width} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}
                </Paragraph>
                <Paragraph style={styles.previewLength}>
                  {measurements.length} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}
                </Paragraph>
                {measurements.shape === RoomShape.L_SHAPED && measurements.extensionWidth && measurements.extensionLength && (
                  <View style={styles.extensionPreview}>
                    <Paragraph style={styles.previewExtensionWidth}>
                      {measurements.extensionWidth} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}
                    </Paragraph>
                    <Paragraph style={styles.previewExtensionLength}>
                      {measurements.extensionLength} {measurements.unit === MeasurementUnit.METERS ? 'm' : 'ft'}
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
