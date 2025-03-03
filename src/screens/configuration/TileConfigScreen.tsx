import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { Button, TextInput, SegmentedButtons } from 'react-native-paper';
import theme from '../../utils/theme';
import { getProjectById, updateProjectTileConfig } from '../../utils/ProjectService';
import { useLogger } from '../../utils/Logger';
import { TileConfig as TileConfigType } from '../../utils/storage/StorageUtils';

interface TileConfigScreenProps {
  navigation: {
    navigate: (screen: string, params?: any) => void;
    goBack: () => void;
  };
  route: {
    params: {
      projectId: string;
    };
  };
}

interface TileConfigForm {
  width: string;
  height: string;
  thickness: string;
  groutWidth: string;
  pattern: 'grid' | 'brick' | 'diagonal' | 'herringbone';
}

const TileConfigScreen = ({ navigation, route }: TileConfigScreenProps) => {
  const logger = useLogger('TileConfigScreen');
  const [config, setConfig] = useState<TileConfigForm>({
    width: '',
    height: '',
    thickness: '',
    groutWidth: '2',
    pattern: 'grid',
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
        
        // If project already has tile config, pre-fill the form
        if (project.tileConfig) {
          setConfig({
            width: project.tileConfig.width.toString(),
            height: project.tileConfig.length.toString(),
            thickness: project.tileConfig.thickness.toString(),
            groutWidth: project.tileConfig.groutWidth.toString(),
            pattern: project.tileConfig.pattern,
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

  const handleConfigChange = (field: keyof TileConfigForm, value: string) => {
    setConfig(prev => ({
      ...prev,
      [field]: field === 'pattern' ? value : value.replace(/[^0-9.]/g, ''),
    }));
  };

  const handleNext = async () => {
    // Validate config
    const { width, height, thickness, groutWidth } = config;
    if (!width || !height || !thickness) {
      Alert.alert('Validation Error', 'Tile width, height, and thickness are required');
      return;
    }

    // Convert to numbers and validate
    const numWidth = parseFloat(width);
    const numHeight = parseFloat(height);
    const numThickness = parseFloat(thickness);
    const numGroutWidth = parseFloat(groutWidth);

    if (isNaN(numWidth) || isNaN(numHeight) || isNaN(numThickness) || isNaN(numGroutWidth)) {
      Alert.alert('Validation Error', 'Please enter valid numbers');
      return;
    }

    // Save tile configuration to project
    setIsSaving(true);
    try {
      const tileConfig: TileConfigType = {
        width: numWidth,
        length: numHeight,
        thickness: numThickness,
        pattern: config.pattern,
        groutWidth: numGroutWidth,
        wallSpacing: 0, // Default wall spacing
      };

      const updatedProject = await updateProjectTileConfig(projectId, tileConfig);

      if (!updatedProject) {
        throw new Error('Failed to update project');
      }

      logger.log(`Updated project tile configuration: ${updatedProject.id}`);
      
      // Navigate to preview with project ID
      navigation.navigate('Preview', { projectId });
    } catch (error) {
      logger.error(`Error saving tile configuration: ${error.message}`);
      Alert.alert('Error', 'Failed to save tile configuration');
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
            label="Grout Width"
            value={config.groutWidth}
            onChangeText={(value) => handleConfigChange('groutWidth', value)}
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
              { value: 'herringbone', label: 'Herringbone' },
            ]}
          />
        </View>

        <View style={styles.buttonContainer}>
          {isSaving ? (
            <View style={styles.savingContainer}>
              <ActivityIndicator size="small" color={theme.colors.primary} />
              <Text style={styles.savingText}>Saving configuration...</Text>
            </View>
          ) : (
            <Button
              mode="contained"
              onPress={handleNext}
              style={styles.button}
              disabled={!config.width || !config.height || !config.thickness}
            >
              Next: Preview Layout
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

export default TileConfigScreen;
