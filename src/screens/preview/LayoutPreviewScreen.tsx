import React, { useState, useEffect, ReactElement } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Svg, { Rect, Line, Polygon } from 'react-native-svg';
import { getProject, saveProject, ProjectData, isRectangularDimensions, isIrregularDimensions } from '../../utils/storage/StorageUtils';
import { calculateOptimalLayout, LayoutResult, Tile, OptimizationOptions } from '../../utils/calculations/LayoutOptimizer';
import { Button } from 'react-native-paper';
import theme from '../../utils/theme';

type RootStackParamList = {
  Home: undefined;
  Measurement: undefined;
  TileConfig: { projectId?: string };
  Preview: { projectId: string };
  CuttingGuide: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
};

type LayoutPreviewScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Preview'>;
  route: RouteProp<RootStackParamList, 'Preview'>;
};

const LayoutPreviewScreen = ({ navigation, route }: LayoutPreviewScreenProps): ReactElement => {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [layoutCalculated, setLayoutCalculated] = useState(false);
  const [layoutResult, setLayoutResult] = useState<LayoutResult | null>(null);
  const [optimizationOptions, setOptimizationOptions] = useState<OptimizationOptions>({
    startPosition: 'center',
    prioritizeFullTiles: true,
    minimizeCuts: true,
    allowRotation: false
  });
  
  const { measurements, tileConfig } = route.params;
  
  useEffect(() => {
    loadProject();
  }, [route.params.projectId]);
  
  const loadProject = async () => {
    try {
      setLoading(true);
      const projectId = route.params.projectId;
      const loadedProject = await getProject(projectId);
      
      if (loadedProject) {
        setProject(loadedProject);
        
        // Calculate layout if not already done
        if (!loadedProject.layoutResults && loadedProject.tileConfig) {
          calculateLayout(loadedProject);
        } else {
          setLayoutCalculated(true);
          
          // If we already have layout results, we still want to calculate the visual layout
          if (loadedProject.tileConfig) {
            try {
              const result = calculateOptimalLayout(loadedProject, optimizationOptions);
              setLayoutResult(result);
            } catch (error) {
              console.error('Error calculating visual layout:', error);
            }
          }
        }
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load project: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };
  
  const calculateLayout = async (currentProject: ProjectData) => {
    if (!currentProject.tileConfig) return;
    
    try {
      // Calculate optimal layout using our new utility
      const result = calculateOptimalLayout(currentProject, optimizationOptions);
      setLayoutResult(result);
      
      // Update project with layout results
      const updatedProject: ProjectData = {
        ...currentProject,
        layoutResults: {
          totalTiles: result.totalTiles,
          wholeTiles: result.wholeTiles,
          cutTiles: result.cutTiles,
          wastagePercentage: result.wastagePercentage,
        },
      };
      
      await saveProject(updatedProject);
      setProject(updatedProject);
      setLayoutCalculated(true);
    } catch (error) {
      Alert.alert('Error', 'Failed to calculate layout: ' + (error instanceof Error ? error.message : String(error)));
    }
  };
  
  const recalculateLayout = async () => {
    if (!project || !project.tileConfig) return;
    
    try {
      setLoading(true);
      
      // Calculate new layout with current options
      const result = calculateOptimalLayout(project, optimizationOptions);
      setLayoutResult(result);
      
      // Update project with new layout results
      const updatedProject: ProjectData = {
        ...project,
        layoutResults: {
          totalTiles: result.totalTiles,
          wholeTiles: result.wholeTiles,
          cutTiles: result.cutTiles,
          wastagePercentage: result.wastagePercentage,
        },
      };
      
      await saveProject(updatedProject);
      setProject(updatedProject);
    } catch (error) {
      Alert.alert('Error', 'Failed to recalculate layout: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };
  
  const renderLayout = () => {
    if (!project || !project.tileConfig || !layoutResult) {
      return (
        <View style={styles.emptyLayout}>
          <Text>No layout data available</Text>
        </View>
      );
    }
    
    // Calculate scale to fit the SVG in the view
    let maxWidth = 300;
    let maxHeight = 300;
    let viewBoxWidth = 0;
    let viewBoxHeight = 0;
    
    if (isRectangularDimensions(project.dimensions)) {
      const { width, length } = project.dimensions;
      viewBoxWidth = width;
      viewBoxHeight = length;
    } else if (isIrregularDimensions(project.dimensions)) {
      // For irregular rooms, find the bounding box
      const { points } = project.dimensions;
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      
      for (const point of points) {
        minX = Math.min(minX, point.x);
        minY = Math.min(minY, point.y);
        maxX = Math.max(maxX, point.x);
        maxY = Math.max(maxY, point.y);
      }
      
      viewBoxWidth = maxX - minX;
      viewBoxHeight = maxY - minY;
    } else {
      return (
        <View style={styles.emptyLayout}>
          <Text>Unsupported room type</Text>
        </View>
      );
    }
    
    // Calculate scale to maintain aspect ratio
    const scaleX = maxWidth / viewBoxWidth;
    const scaleY = maxHeight / viewBoxHeight;
    const scale = Math.min(scaleX, scaleY);
    
    const scaledWidth = viewBoxWidth * scale;
    const scaledHeight = viewBoxHeight * scale;
    
    // Render tiles from layout result
    const tiles = layoutResult.tiles.map((tile, index) => {
      const scaledX = tile.x * scale;
      const scaledY = tile.y * scale;
      const scaledWidth = tile.width * scale;
      const scaledHeight = tile.height * scale;
      
      // Handle tile rotation if present
      if (tile.rotation) {
        // For rotated tiles, we need to use a transform
        const centerX = scaledX + scaledWidth / 2;
        const centerY = scaledY + scaledHeight / 2;
        
        return (
          <Rect
            key={`tile-${index}`}
            x={scaledX}
            y={scaledY}
            width={scaledWidth}
            height={scaledHeight}
            fill={tile.isCut ? '#FF9800' : '#2196F3'}
            stroke="#fff"
            strokeWidth={1}
            transform={`rotate(${tile.rotation}, ${centerX}, ${centerY})`}
          />
        );
      }
      
      // For non-rotated tiles
      return (
        <Rect
          key={`tile-${index}`}
          x={scaledX}
          y={scaledY}
          width={scaledWidth}
          height={scaledHeight}
          fill={tile.isCut ? '#FF9800' : '#2196F3'}
          stroke="#fff"
          strokeWidth={1}
        />
      );
    });
    
    // Render room outline for irregular rooms
    let roomOutline = null;
    if (isIrregularDimensions(project.dimensions)) {
      const { points } = project.dimensions;
      const pointsString = points.map(p => `${p.x * scale},${p.y * scale}`).join(' ');
      
      roomOutline = (
        <Polygon
          points={pointsString}
          fill="none"
          stroke="#333"
          strokeWidth={2}
        />
      );
    }
    
    return (
      <View style={styles.layoutContainer}>
        <Svg width={scaledWidth} height={scaledHeight} viewBox={`0 0 ${scaledWidth} ${scaledHeight}`}>
          {roomOutline}
          {tiles}
        </Svg>
      </View>
    );
  };
  
  const renderLayoutStatistics = () => {
    if (!project || !project.layoutResults) return null;
    
    const { totalTiles, wholeTiles, cutTiles, wastagePercentage } = project.layoutResults;
    
    return (
      <View style={styles.statsContainer}>
        <Text style={styles.statsTitle}>Layout Statistics</Text>
        
        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Total Tiles:</Text>
          <Text style={styles.statsValue}>{totalTiles}</Text>
        </View>
        
        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Whole Tiles:</Text>
          <Text style={styles.statsValue}>{wholeTiles}</Text>
        </View>
        
        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Cut Tiles:</Text>
          <Text style={styles.statsValue}>{cutTiles}</Text>
        </View>
        
        <View style={styles.statsRow}>
          <Text style={styles.statsLabel}>Wastage:</Text>
          <Text style={styles.statsValue}>{wastagePercentage.toFixed(2)}%</Text>
        </View>
      </View>
    );
  };
  
  const renderOptimizationOptions = () => {
    return (
      <View style={styles.optionsContainer}>
        <Text style={styles.optionsTitle}>Optimization Options</Text>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Start Position:</Text>
          <View style={styles.optionButtons}>
            <TouchableOpacity
              style={[
                styles.optionButton,
                optimizationOptions.startPosition === 'center' && styles.optionButtonActive
              ]}
              onPress={() => setOptimizationOptions({
                ...optimizationOptions,
                startPosition: 'center'
              })}
            >
              <Text style={styles.optionButtonText}>Center</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={[
                styles.optionButton,
                optimizationOptions.startPosition === 'corner' && styles.optionButtonActive
              ]}
              onPress={() => setOptimizationOptions({
                ...optimizationOptions,
                startPosition: 'corner'
              })}
            >
              <Text style={styles.optionButtonText}>Corner</Text>
            </TouchableOpacity>
          </View>
        </View>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Prioritize Full Tiles:</Text>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              optimizationOptions.prioritizeFullTiles && styles.toggleButtonActive
            ]}
            onPress={() => setOptimizationOptions({
              ...optimizationOptions,
              prioritizeFullTiles: !optimizationOptions.prioritizeFullTiles
            })}
          >
            <Text style={styles.toggleButtonText}>
              {optimizationOptions.prioritizeFullTiles ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Minimize Cuts:</Text>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              optimizationOptions.minimizeCuts && styles.toggleButtonActive
            ]}
            onPress={() => setOptimizationOptions({
              ...optimizationOptions,
              minimizeCuts: !optimizationOptions.minimizeCuts
            })}
          >
            <Text style={styles.toggleButtonText}>
              {optimizationOptions.minimizeCuts ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Allow Rotation:</Text>
          <TouchableOpacity
            style={[
              styles.toggleButton,
              optimizationOptions.allowRotation && styles.toggleButtonActive
            ]}
            onPress={() => setOptimizationOptions({
              ...optimizationOptions,
              allowRotation: !optimizationOptions.allowRotation
            })}
          >
            <Text style={styles.toggleButtonText}>
              {optimizationOptions.allowRotation ? 'ON' : 'OFF'}
            </Text>
          </TouchableOpacity>
        </View>
        
        <TouchableOpacity
          style={styles.recalculateButton}
          onPress={recalculateLayout}
        >
          <Text style={styles.recalculateButtonText}>Recalculate Layout</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  const renderActionButtons = () => {
    return (
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (project) {
              navigation.navigate('CuttingGuide', { projectId: project.id });
            }
          }}
        >
          <Text style={styles.actionButtonText}>View Cutting Guide</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => {
            if (project) {
              navigation.navigate('MaterialEstimate', { projectId: project.id });
            }
          }}
        >
          <Text style={styles.actionButtonText}>Material Estimate</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.exportButton]}
          onPress={() => {
            if (project) {
              navigation.navigate('Export', { projectId: project.id });
            }
          }}
        >
          <Text style={styles.actionButtonText}>Export Project</Text>
        </TouchableOpacity>
      </View>
    );
  };
  
  // Calculate total area
  const totalArea = measurements.width * measurements.length;
  
  // Calculate number of tiles needed (rough estimate)
  const tileArea = (tileConfig.width / 100) * (tileConfig.height / 100); // Convert cm² to m²
  const tilesNeeded = Math.ceil(totalArea / tileArea * 1.1); // Add 10% for waste

  const handleNext = () => {
    navigation.navigate('CuttingGuide', {
      measurements,
      tileConfig,
    });
  };
  
  if (loading && !layoutCalculated) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Calculating optimal layout...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Layout Preview</Text>
        {project && (
          <Text style={styles.subtitle}>{project.name}</Text>
        )}
      </View>
      
      {renderLayout()}
      {renderLayoutStatistics()}
      {renderOptimizationOptions()}
      {renderActionButtons()}
      
      <View style={styles.infoContainer}>
        <Text style={styles.subtitle}>Room Dimensions</Text>
        <Text style={styles.info}>Width: {measurements.width}m</Text>
        <Text style={styles.info}>Length: {measurements.length}m</Text>
        <Text style={styles.info}>Height: {measurements.height}m</Text>
        <Text style={styles.info}>Total Area: {totalArea.toFixed(2)}m²</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.subtitle}>Tile Configuration</Text>
        <Text style={styles.info}>Width: {tileConfig.width}cm</Text>
        <Text style={styles.info}>Height: {tileConfig.height}cm</Text>
        <Text style={styles.info}>Thickness: {tileConfig.thickness}cm</Text>
        <Text style={styles.info}>Spacing: {tileConfig.spacing}mm</Text>
        <Text style={styles.info}>Pattern: {tileConfig.pattern}</Text>
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.subtitle}>Estimated Materials</Text>
        <Text style={styles.info}>Tiles Needed: {tilesNeeded}</Text>
        <Text style={styles.info}>(Including 10% extra for cuts and waste)</Text>
      </View>

      <View style={styles.previewContainer}>
        <Text style={styles.subtitle}>Layout Preview</Text>
        {/* TODO: Add actual layout preview visualization */}
        <View style={styles.previewPlaceholder}>
          <Text style={styles.placeholderText}>
            Layout visualization coming soon
          </Text>
        </View>
      </View>

      <View style={styles.buttonContainer}>
        <Button
          mode="contained"
          onPress={handleNext}
          style={styles.button}
        >
          Next: Cutting Guide
        </Button>
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>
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
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  emptyLayout: {
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  layoutContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statsContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statsLabel: {
    fontSize: 16,
    color: '#666',
  },
  statsValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  optionsContainer: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 0,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  optionsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  optionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionLabel: {
    fontSize: 16,
    color: '#666',
  },
  optionButtons: {
    flexDirection: 'row',
  },
  optionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    marginLeft: 8,
  },
  optionButtonActive: {
    backgroundColor: '#2196F3',
  },
  optionButtonText: {
    fontSize: 14,
    color: '#333',
  },
  toggleButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
  },
  toggleButtonActive: {
    backgroundColor: '#4CAF50',
  },
  toggleButtonText: {
    fontSize: 14,
    color: '#333',
  },
  recalculateButton: {
    backgroundColor: '#FF9800',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 16,
  },
  recalculateButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
    marginTop: 0,
  },
  button: {
    flex: 1,
    padding: 12,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
    marginHorizontal: 8,
  },
  primaryButton: {
    backgroundColor: '#4CAF50',
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#333',
  },
  actionButtonsContainer: {
    margin: 16,
    marginTop: 0,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginBottom: 8,
  },
  exportButton: {
    backgroundColor: '#FF9800',
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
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
  previewContainer: {
    marginBottom: theme.spacing.xl,
  },
  previewPlaceholder: {
    height: 200,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.roundness,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
  },
  placeholderText: {
    fontSize: 16,
    color: theme.colors.disabled,
  },
});

export default LayoutPreviewScreen; 