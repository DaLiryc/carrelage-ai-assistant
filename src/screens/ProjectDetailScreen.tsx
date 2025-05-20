import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator,
  Image
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { 
  getProject, 
  deleteProject, 
  ProjectData, 
  isRectangularDimensions,
  isIrregularDimensions,
  StorageError
} from '../utils/storage/StorageUtils';
import { useLogger } from '../utils/Logger';
import Button from '../components/shared/Button';
import Snackbar from '../components/shared/Snackbar';

type ProjectDetailScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'ProjectDetail'>;
  route: RouteProp<RootStackParamList, 'ProjectDetail'>;
};

const ProjectDetailScreen: React.FC<ProjectDetailScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('ProjectDetailScreen');
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [snackbar, setSnackbar] = useState<{ visible: boolean; message: string; type: 'success' | 'error' }>({
    visible: false,
    message: '',
    type: 'success'
  });
  
  useEffect(() => {
    loadProject();
  }, [route.params.projectId]);
  
  const loadProject = async () => {
    try {
      setLoading(true);
      setError(null);
      const projectId = route.params.projectId;
      const loadedProject = await getProject(projectId);
      
      if (loadedProject) {
        setProject(loadedProject);
        logger.log('Project loaded successfully', { projectId });
      } else {
        setError('Project not found');
        logger.error('Project not found', { projectId });
        navigation.goBack();
      }
    } catch (error) {
      const errorMessage = error instanceof StorageError 
        ? error.message 
        : 'Failed to load project. Please try again.';
      setError(errorMessage);
      logger.error('Failed to load project', { error, projectId: route.params.projectId });
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteProject = () => {
    Alert.alert(
      'Delete Project',
      'Are you sure you want to delete this project? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: async () => {
            if (!project) return;
            
            try {
              const success = await deleteProject(project.id);
              if (success) {
                setSnackbar({
                  visible: true,
                  message: 'Project deleted successfully',
                  type: 'success'
                });
                navigation.navigate('Home');
              } else {
                setSnackbar({
                  visible: true,
                  message: 'Failed to delete project',
                  type: 'error'
                });
              }
            } catch (error) {
              const errorMessage = error instanceof StorageError
                ? error.message
                : 'Failed to delete project. Please try again.';
              setSnackbar({
                visible: true,
                message: errorMessage,
                type: 'error'
              });
              logger.error('Failed to delete project', { error, projectId: project.id });
            }
          }
        }
      ]
    );
  };
  
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };
  
  const renderDimensions = () => {
    if (!project) return null;
    
    if (isRectangularDimensions(project.dimensions)) {
      const { width, length } = project.dimensions;
      const area = width * length;
      
      return (
        <>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Width:</Text>
            <Text style={styles.detailValue}>{width} {project.unit}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Length:</Text>
            <Text style={styles.detailValue}>{length} {project.unit}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Area:</Text>
            <Text style={styles.detailValue}>{(area as number).toFixed(2)} sq {project.unit}</Text>
          </View>
        </>
      );
    } else if (isIrregularDimensions(project.dimensions)) {
      const { area, perimeter } = project.dimensions;
      
      return (
        <>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Shape:</Text>
            <Text style={styles.detailValue}>Irregular</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Area:</Text>
            <Text style={styles.detailValue}>{(area as number).toFixed(2)} sq {project.unit}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Perimeter:</Text>
            <Text style={styles.detailValue}>{(perimeter as number).toFixed(2)} {project.unit}</Text>
          </View>
        </>
      );
    }
    
    return null;
  };
  
  const renderTileConfig = () => {
    if (!project || !project.tileConfig) return null;
    
    const { tileWidth, tileHeight, pattern, groutWidth } = project.tileConfig;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tile Configuration</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Tile Size:</Text>
          <Text style={styles.detailValue}>{tileWidth}\" × {tileHeight}\"</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Pattern:</Text>
          <Text style={styles.detailValue}>{pattern.charAt(0).toUpperCase() + pattern.slice(1)}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Grout Width:</Text>
          <Text style={styles.detailValue}>{groutWidth}\"</Text>
        </View>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (project) {
              const projectDataForNav: ProjectData = {
                id: project.id || `temp-${Date.now()}`,
                name: project.name || 'Unnamed Project',
                dimensions: project.dimensions,
                tileConfig: project.tileConfig ? { 
                    ...project.tileConfig,
                    tileWidth: project.tileConfig.tileWidth?.toString() || '',
                    tileHeight: project.tileConfig.tileHeight?.toString() || '',
                    groutWidth: project.tileConfig.groutWidth?.toString() || '3.0',
                 } : undefined,
                createdAt: project.createdAt || new Date().toISOString(),
                updatedAt: project.updatedAt || new Date().toISOString(),
                userId: (project as any).userId || 'temp-user',
              };
              navigation.navigate('TileConfig', { projectData: projectDataForNav });
            } else {
              Alert.alert('Error', 'Project data not loaded yet.');
            }
          }}
        >
          <Text style={styles.actionButtonText}>Edit Tile Configuration</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  const renderLayoutResults = () => {
    if (!project || !project.layoutResults) return null;
    
    const { totalTiles, wholeTiles, cutTiles, wastagePercentage } = project.layoutResults;
    
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Layout Results</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Total Tiles:</Text>
          <Text style={styles.detailValue}>{totalTiles}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Whole Tiles:</Text>
          <Text style={styles.detailValue}>{wholeTiles}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Cut Tiles:</Text>
          <Text style={styles.detailValue}>{cutTiles}</Text>
        </View>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Wastage:</Text>
          <Text style={styles.detailValue}>{wastagePercentage.toFixed(2)}%</Text>
        </View>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (project) {
              const projectDataForNav: ProjectData = {
                id: project.id || `temp-${Date.now()}`,
                name: project.name || 'Unnamed Project',
                dimensions: project.dimensions,
                tileConfig: project.tileConfig ? { 
                    ...project.tileConfig,
                    tileWidth: project.tileConfig.tileWidth?.toString() || '',
                    tileHeight: project.tileConfig.tileHeight?.toString() || '',
                    groutWidth: project.tileConfig.groutWidth?.toString() || '3.0',
                 } : undefined,
                createdAt: project.createdAt || new Date().toISOString(),
                updatedAt: project.updatedAt || new Date().toISOString(),
                userId: (project as any).userId || 'temp-user',
              };
              navigation.navigate('Preview', { projectData: projectDataForNav });
            } else {
              Alert.alert('Error', 'Project data not loaded yet.');
            }
          }}
        >
          <Text style={styles.actionButtonText}>View Layout Preview</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading project...</Text>
      </View>
    );
  }
  
  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
        <Button
          title="Try Again"
          onPress={loadProject}
          style={styles.retryButton}
        />
      </View>
    );
  }
  
  if (!project) {
    return null;
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{project.name}</Text>
        <Text style={styles.subtitle}>
          Created: {formatDate(project.createdAt)}
        </Text>
      </View>
      
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Room Details</Text>
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Room Type:</Text>
          <Text style={styles.detailValue}>
            {project.roomType.charAt(0).toUpperCase() + project.roomType.slice(1)}
          </Text>
        </View>
        
        {renderDimensions()}
        
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Unit:</Text>
          <Text style={styles.detailValue}>
            {project.unit.charAt(0).toUpperCase() + project.unit.slice(1)}
          </Text>
        </View>
        
        {project.images.length > 0 && (
          <View style={styles.imagesContainer}>
            <Text style={styles.imagesTitle}>Room Images:</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {project.images.map((imageUri, index) => (
                <Image
                  key={index}
                  source={{ uri: imageUri }}
                  style={styles.roomImage}
                  resizeMode="cover"
                />
              ))}
            </ScrollView>
          </View>
        )}
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => navigation.navigate('Measurements')}
        >
          <Text style={styles.actionButtonText}>Edit Measurements</Text>
        </TouchableOpacity>
      </View>
      
      {renderTileConfig()}
      
      {renderLayoutResults()}
      
      <View style={styles.buttonContainer}>
        {!project.tileConfig && (
          <TouchableOpacity
            style={[styles.button, styles.configButton]}
            onPress={() => {
              if (project) {
                const projectDataForNav: ProjectData = {
                  id: project.id || `temp-${Date.now()}`,
                  name: project.name || 'Unnamed Project',
                  dimensions: project.dimensions,
                  tileConfig: project.tileConfig ? { 
                      ...project.tileConfig,
                      tileWidth: project.tileConfig.tileWidth?.toString() || '',
                      tileHeight: project.tileConfig.tileHeight?.toString() || '',
                      groutWidth: project.tileConfig.groutWidth?.toString() || '3.0',
                   } : undefined,
                  createdAt: project.createdAt || new Date().toISOString(),
                  updatedAt: project.updatedAt || new Date().toISOString(),
                  userId: (project as any).userId || 'temp-user',
                };
                navigation.navigate('TileConfig', { projectData: projectDataForNav });
              } else {
                Alert.alert('Error', 'Project data not available');
              }
            }}
          >
            <Text style={styles.buttonText}>Configure Tiles</Text>
          </TouchableOpacity>
        )}
        
        {!project.layoutResults && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => {
                if (project) {
                  const projectDataForNav: ProjectData = {
                    id: project.id || `temp-${Date.now()}`,
                    name: project.name || 'Unnamed Project',
                    dimensions: project.dimensions,
                    tileConfig: project.tileConfig ? { 
                        ...project.tileConfig,
                        tileWidth: project.tileConfig.tileWidth?.toString() || '',
                        tileHeight: project.tileConfig.tileHeight?.toString() || '',
                        groutWidth: project.tileConfig.groutWidth?.toString() || '3.0',
                     } : undefined,
                    createdAt: project.createdAt || new Date().toISOString(),
                    updatedAt: project.updatedAt || new Date().toISOString(),
                    userId: (project as any).userId || 'temp-user',
                  };
                  navigation.navigate('Preview', { projectData: projectDataForNav });
                } else {
                  Alert.alert('Error', 'Project data not loaded yet.');
                }
              }}
            >
              <Text style={styles.actionButtonText}>View Layout Preview</Text>
            </TouchableOpacity>
          </View>
        )}
        
        <TouchableOpacity
          style={[styles.button, styles.deleteButton]}
          onPress={handleDeleteProject}
        >
          <Text style={styles.buttonText}>Delete Project</Text>
        </TouchableOpacity>
      </View>
      
      <Snackbar
        visible={snackbar.visible}
        message={snackbar.message}
        type={snackbar.type}
        onDismiss={() => setSnackbar(prev => ({ ...prev, visible: false }))}
      />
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
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: '#666',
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
    fontSize: 14,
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
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  detailLabel: {
    fontSize: 16,
    color: '#666',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  imagesContainer: {
    marginTop: 16,
  },
  imagesTitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  roomImage: {
    width: 120,
    height: 120,
    borderRadius: 8,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  actionButton: {
    backgroundColor: '#FF9800',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 16,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 8,
    alignItems: 'center',
  },
  configButton: {
    backgroundColor: '#2196F3',
  },
  previewButton: {
    backgroundColor: '#4CAF50',
  },
  deleteButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    marginTop: 16,
  },
});

export default ProjectDetailScreen; 