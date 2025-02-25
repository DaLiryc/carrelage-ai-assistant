import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  TextInput, 
  ScrollView, 
  Alert,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { getCurrentProject, saveProject, ProjectData } from '../../utils/storage/StorageUtils';

type RootStackParamList = {
  Home: undefined;
  Measurement: undefined;
  TileConfig: { projectId?: string };
  Preview: { projectId: string };
};

type TileConfigScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'TileConfig'>;
  route: RouteProp<RootStackParamList, 'TileConfig'>;
};

type TilePattern = 'grid' | 'brick' | 'herringbone' | 'diagonal';

interface TileConfig {
  width: string;
  length: string;
  thickness: string;
  pattern: TilePattern;
  groutWidth: string;
  wallSpacing: string;
}

const TileConfigScreen: React.FC<TileConfigScreenProps> = ({ navigation, route }) => {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tileConfig, setTileConfig] = useState<TileConfig>({
    width: '',
    length: '',
    thickness: '',
    pattern: 'grid',
    groutWidth: '0.25',
    wallSpacing: '0.5',
  });
  
  useEffect(() => {
    loadProject();
  }, [route.params?.projectId]);
  
  const loadProject = async () => {
    try {
      setLoading(true);
      const loadedProject = await getCurrentProject();
      if (loadedProject) {
        setProject(loadedProject);
        
        // If the project already has tile configuration, load it
        if (loadedProject.tileConfig) {
          setTileConfig({
            width: loadedProject.tileConfig.width.toString(),
            length: loadedProject.tileConfig.length.toString(),
            thickness: loadedProject.tileConfig.thickness.toString(),
            pattern: loadedProject.tileConfig.pattern,
            groutWidth: loadedProject.tileConfig.groutWidth.toString(),
            wallSpacing: loadedProject.tileConfig.wallSpacing.toString(),
          });
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load project: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (key: keyof TileConfig, value: string) => {
    if (key === 'pattern') {
      setTileConfig({ ...tileConfig, pattern: value as TilePattern });
      return;
    }
    
    // For numeric inputs, only allow numbers and decimal point
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setTileConfig({ ...tileConfig, [key]: value });
    }
  };
  
  const handleSaveConfig = async () => {
    if (!project) return;
    
    // Validate inputs
    const requiredFields: (keyof TileConfig)[] = ['width', 'length', 'thickness', 'groutWidth', 'wallSpacing'];
    const missingFields = requiredFields.filter(field => !tileConfig[field]);
    
    if (missingFields.length > 0) {
      Alert.alert('Missing Information', 'Please fill in all required fields');
      return;
    }
    
    try {
      // Update the project with tile configuration
      const updatedProject: ProjectData = {
        ...project,
        tileConfig: {
          width: parseFloat(tileConfig.width),
          length: parseFloat(tileConfig.length),
          thickness: parseFloat(tileConfig.thickness),
          pattern: tileConfig.pattern,
          groutWidth: parseFloat(tileConfig.groutWidth),
          wallSpacing: parseFloat(tileConfig.wallSpacing),
        },
      };
      
      await saveProject(updatedProject);
      
      // Navigate to the preview screen
      navigation.navigate('Preview', { projectId: project.id });
    } catch (error) {
      Alert.alert('Error', 'Failed to save configuration: ' + (error instanceof Error ? error.message : String(error)));
    }
  };
  
  const renderPatternPreview = (pattern: TilePattern) => {
    // In a real app, we would render SVG previews of each pattern
    // For now, we'll just use placeholder images
    let imageSrc;
    switch (pattern) {
      case 'grid':
        return (
          <View style={styles.patternPreview}>
            <View style={styles.gridRow}>
              <View style={styles.gridTile} />
              <View style={styles.gridTile} />
            </View>
            <View style={styles.gridRow}>
              <View style={styles.gridTile} />
              <View style={styles.gridTile} />
            </View>
          </View>
        );
      case 'brick':
        return (
          <View style={styles.patternPreview}>
            <View style={styles.brickRow}>
              <View style={styles.brickTile} />
              <View style={styles.brickTile} />
            </View>
            <View style={styles.brickRow}>
              <View style={[styles.brickTile, { marginLeft: 20 }]} />
              <View style={styles.brickTile} />
            </View>
          </View>
        );
      case 'herringbone':
        return (
          <View style={styles.patternPreview}>
            <View style={styles.herringboneContainer}>
              <View style={styles.herringboneTile1} />
              <View style={styles.herringboneTile2} />
              <View style={styles.herringboneTile1} />
              <View style={styles.herringboneTile2} />
            </View>
          </View>
        );
      case 'diagonal':
        return (
          <View style={styles.patternPreview}>
            <View style={styles.diagonalContainer}>
              <View style={styles.diagonalTile} />
              <View style={styles.diagonalTile} />
              <View style={styles.diagonalTile} />
              <View style={styles.diagonalTile} />
            </View>
          </View>
        );
      default:
        return <View style={styles.patternPreview} />;
    }
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading project...</Text>
      </View>
    );
  }
  
  if (!project) {
    return (
      <View style={styles.loadingContainer}>
        <Text>No active project found</Text>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.buttonText}>Go to Home</Text>
        </TouchableOpacity>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tile Configuration</Text>
        <Text style={styles.subtitle}>Configure your tiles and layout pattern</Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tile Dimensions</Text>
        
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Width:</Text>
          <TextInput
            style={styles.input}
            value={tileConfig.width}
            onChangeText={(value) => handleInputChange('width', value)}
            keyboardType="numeric"
            placeholder="Width in inches"
          />
          <Text style={styles.unitLabel}>in</Text>
        </View>
        
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Length:</Text>
          <TextInput
            style={styles.input}
            value={tileConfig.length}
            onChangeText={(value) => handleInputChange('length', value)}
            keyboardType="numeric"
            placeholder="Length in inches"
          />
          <Text style={styles.unitLabel}>in</Text>
        </View>
        
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Thickness:</Text>
          <TextInput
            style={styles.input}
            value={tileConfig.thickness}
            onChangeText={(value) => handleInputChange('thickness', value)}
            keyboardType="numeric"
            placeholder="Thickness in inches"
          />
          <Text style={styles.unitLabel}>in</Text>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tile Pattern</Text>
        
        <View style={styles.patternContainer}>
          <TouchableOpacity
            style={[
              styles.patternOption,
              tileConfig.pattern === 'grid' && styles.patternOptionActive
            ]}
            onPress={() => handleInputChange('pattern', 'grid')}
          >
            {renderPatternPreview('grid')}
            <Text style={styles.patternText}>Grid</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.patternOption,
              tileConfig.pattern === 'brick' && styles.patternOptionActive
            ]}
            onPress={() => handleInputChange('pattern', 'brick')}
          >
            {renderPatternPreview('brick')}
            <Text style={styles.patternText}>Brick</Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.patternContainer}>
          <TouchableOpacity
            style={[
              styles.patternOption,
              tileConfig.pattern === 'herringbone' && styles.patternOptionActive
            ]}
            onPress={() => handleInputChange('pattern', 'herringbone')}
          >
            {renderPatternPreview('herringbone')}
            <Text style={styles.patternText}>Herringbone</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.patternOption,
              tileConfig.pattern === 'diagonal' && styles.patternOptionActive
            ]}
            onPress={() => handleInputChange('pattern', 'diagonal')}
          >
            {renderPatternPreview('diagonal')}
            <Text style={styles.patternText}>Diagonal</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Spacing</Text>
        
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Grout Width:</Text>
          <TextInput
            style={styles.input}
            value={tileConfig.groutWidth}
            onChangeText={(value) => handleInputChange('groutWidth', value)}
            keyboardType="numeric"
            placeholder="Grout width in inches"
          />
          <Text style={styles.unitLabel}>in</Text>
        </View>
        
        <View style={styles.inputRow}>
          <Text style={styles.inputLabel}>Wall Spacing:</Text>
          <TextInput
            style={styles.input}
            value={tileConfig.wallSpacing}
            onChangeText={(value) => handleInputChange('wallSpacing', value)}
            keyboardType="numeric"
            placeholder="Wall spacing in inches"
          />
          <Text style={styles.unitLabel}>in</Text>
        </View>
      </View>
      
      <TouchableOpacity
        style={styles.saveButton}
        onPress={handleSaveConfig}
      >
        <Text style={styles.saveButtonText}>Continue to Preview</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  inputLabel: {
    width: 100,
    fontSize: 16,
    color: '#333',
  },
  input: {
    flex: 1,
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 4,
    paddingHorizontal: 8,
  },
  unitLabel: {
    marginLeft: 8,
    width: 30,
    fontSize: 16,
    color: '#666',
  },
  patternContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  patternOption: {
    width: '48%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
  },
  patternOptionActive: {
    borderColor: '#2196F3',
    backgroundColor: 'rgba(33, 150, 243, 0.1)',
  },
  patternPreview: {
    width: 100,
    height: 100,
    backgroundColor: '#f0f0f0',
    marginBottom: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  patternText: {
    fontSize: 14,
    color: '#333',
  },
  gridRow: {
    flexDirection: 'row',
  },
  gridTile: {
    width: 40,
    height: 40,
    backgroundColor: '#2196F3',
    margin: 2,
  },
  brickRow: {
    flexDirection: 'row',
  },
  brickTile: {
    width: 40,
    height: 20,
    backgroundColor: '#FF9800',
    margin: 2,
  },
  herringboneContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 90,
    height: 90,
  },
  herringboneTile1: {
    width: 30,
    height: 15,
    backgroundColor: '#4CAF50',
    margin: 2,
    transform: [{ rotate: '45deg' }],
  },
  herringboneTile2: {
    width: 30,
    height: 15,
    backgroundColor: '#4CAF50',
    margin: 2,
    transform: [{ rotate: '135deg' }],
  },
  diagonalContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 90,
    height: 90,
  },
  diagonalTile: {
    width: 40,
    height: 40,
    backgroundColor: '#9C27B0',
    margin: 2,
    transform: [{ rotate: '45deg' }],
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    marginTop: 16,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  saveButton: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    margin: 16,
    alignItems: 'center',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default TileConfigScreen; 