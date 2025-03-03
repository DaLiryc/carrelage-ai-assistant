import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Button, TextInput, IconButton } from 'react-native-paper';
import theme from '../../utils/theme';
import { getProjectById, updateProjectMeasurements } from '../../utils/ProjectService';
import { useLogger } from '../../utils/Logger';

interface MeasurementScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
  };
  route: {
    params: {
      projectId: string;
    };
  };
}

interface RoomMeasurement {
  width: string;
  length: string;
  height: string;
}

const MeasurementScreen = ({ navigation, route }: MeasurementScreenProps) => {
  const logger = useLogger('MeasurementScreen');
  const [measurements, setMeasurements] = useState<RoomMeasurement>({
    width: '',
    length: '',
    height: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const { projectId } = route.params;

  // Load project data when component mounts
  useEffect(() => {
    const loadProject = async () => {
      if (!projectId) {
        logger.error('No project ID provided');
        Alert.alert('Error', 'No project ID provided');
        navigation.goBack();
        return;
      }

      setIsLoading(true);
      try {
        const project = await getProjectById(projectId);
        if (!project) {
          logger.error(`Project not found: ${projectId}`);
          Alert.alert('Error', 'Project not found');
          navigation.goBack();
          return;
        }

        logger.log(`Loaded project: ${project.name} (${project.id})`);
        
        // If project already has dimensions, pre-fill the form
        if (project.roomType === 'rectangular' && 'width' in project.dimensions && 'length' in project.dimensions) {
          setMeasurements({
            width: project.dimensions.width.toString(),
            length: project.dimensions.length.toString(),
            height: '0', // Default height
          });
        }
      } catch (error) {
        logger.error(`Error loading project: ${error.message}`);
        Alert.alert('Error', 'Failed to load project data');
      } finally {
        setIsLoading(false);
      }
    };

    loadProject();
  }, [projectId, navigation]);

  const handleMeasurementChange = (field: keyof RoomMeasurement, value: string) => {
    setMeasurements(prev => ({
      ...prev,
      [field]: value.replace(/[^0-9.]/g, ''),
    }));
  };

  const handleNext = async () => {
    // Validate measurements
    const { width, length, height } = measurements;
    if (!width || !length) {
      Alert.alert('Validation Error', 'Width and length are required');
      return;
    }

    // Convert to numbers and validate
    const numWidth = parseFloat(width);
    const numLength = parseFloat(length);
    const numHeight = parseFloat(height || '0');

    if (isNaN(numWidth) || isNaN(numLength) || isNaN(numHeight)) {
      Alert.alert('Validation Error', 'Please enter valid numbers');
      return;
    }

    // Save measurements to project
    setIsSaving(true);
    try {
      const updatedProject = await updateProjectMeasurements(
        projectId,
        numWidth,
        numLength,
        numHeight
      );

      if (!updatedProject) {
        throw new Error('Failed to update project');
      }

      logger.log(`Updated project measurements: ${updatedProject.id}`);
      
      // Navigate to tile configuration with project ID
      navigation.navigate('TileConfig', { projectId });
    } catch (error) {
      logger.error(`Error saving measurements: ${error.message}`);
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
            label="Room Height (optional)"
            value={measurements.height}
            onChangeText={(value) => handleMeasurementChange('height', value)}
            keyboardType="numeric"
            style={styles.input}
            mode="outlined"
            right={<TextInput.Affix text="m" />}
          />
        </View>

        <View style={styles.buttonContainer}>
          {isSaving ? (
            <View style={styles.savingContainer}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={styles.savingText}>Saving measurements...</Text>
            </View>
          ) : (
            <Button
              mode="contained"
              onPress={handleNext}
              style={styles.button}
              disabled={!measurements.width || !measurements.length}
            >
              Next: Tile Configuration
            </Button>
          )}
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
  savingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
  },
  savingText: {
    marginLeft: theme.spacing.md,
    fontSize: 16,
    color: theme.colors.text,
  },
});

export default MeasurementScreen;
