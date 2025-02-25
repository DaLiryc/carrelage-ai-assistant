import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator,
  FlatList
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import Svg, { Rect, Line, Path } from 'react-native-svg';
import { getProject, ProjectData } from '../../utils/storage/StorageUtils';
import { calculateOptimalLayout, LayoutResult, Tile } from '../../utils/calculations/LayoutOptimizer';

type RootStackParamList = {
  Home: undefined;
  Preview: { projectId: string };
  CuttingGuide: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
};

type CuttingGuideScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'CuttingGuide'>;
  route: RouteProp<RootStackParamList, 'CuttingGuide'>;
};

// Helper type for grouped cut tiles
type CutTileGroup = {
  width: number;
  height: number;
  count: number;
  tiles: Tile[];
};

const CuttingGuideScreen: React.FC<CuttingGuideScreenProps> = ({ navigation, route }) => {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [layoutResult, setLayoutResult] = useState<LayoutResult | null>(null);
  const [cutTileGroups, setCutTileGroups] = useState<CutTileGroup[]>([]);
  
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
        
        // Calculate layout if needed
        if (loadedProject.tileConfig) {
          const layout = calculateOptimalLayout(loadedProject);
          setLayoutResult(layout);
          
          // Group cut tiles by dimensions
          groupCutTiles(layout.tiles);
        }
      } else {
        Alert.alert('Error', 'Project not found');
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to load project: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };
  
  const groupCutTiles = (tiles: Tile[]) => {
    const cutTiles = tiles.filter(tile => tile.isCut);
    const groups: CutTileGroup[] = [];
    
    // Round dimensions to 2 decimal places for grouping
    cutTiles.forEach(tile => {
      const width = parseFloat(tile.width.toFixed(2));
      const height = parseFloat(tile.height.toFixed(2));
      
      // Check if we already have a group with these dimensions
      const existingGroup = groups.find(group => 
        (Math.abs(group.width - width) < 0.01 && Math.abs(group.height - height) < 0.01) ||
        (Math.abs(group.width - height) < 0.01 && Math.abs(group.height - width) < 0.01)
      );
      
      if (existingGroup) {
        existingGroup.count++;
        existingGroup.tiles.push(tile);
      } else {
        groups.push({
          width,
          height,
          count: 1,
          tiles: [tile]
        });
      }
    });
    
    // Sort groups by count (most common cuts first)
    groups.sort((a, b) => b.count - a.count);
    
    setCutTileGroups(groups);
  };
  
  const renderCutTilePreview = (tile: Tile, originalWidth: number, originalHeight: number) => {
    const scale = 100; // Scale factor for SVG
    const padding = 10;
    const svgWidth = originalWidth * scale + padding * 2;
    const svgHeight = originalHeight * scale + padding * 2;
    
    // Calculate cut lines
    const cutPath: React.ReactNode[] = [];
    
    // This is a simplified example - in a real app, you would calculate actual cut lines
    // based on the tile's position and dimensions
    if (tile.width < originalWidth) {
      cutPath.push(
        <Line
          key="vertical-cut"
          x1={padding + tile.width * scale}
          y1={padding}
          x2={padding + tile.width * scale}
          y2={padding + originalHeight * scale}
          stroke="red"
          strokeWidth={2}
          strokeDasharray="5,5"
        />
      );
    }
    
    if (tile.height < originalHeight) {
      cutPath.push(
        <Line
          key="horizontal-cut"
          x1={padding}
          y1={padding + tile.height * scale}
          x2={padding + originalWidth * scale}
          y2={padding + tile.height * scale}
          stroke="red"
          strokeWidth={2}
          strokeDasharray="5,5"
        />
      );
    }
    
    return (
      <Svg width={svgWidth} height={svgHeight} viewBox={`0 0 ${svgWidth} ${svgHeight}`}>
        {/* Original tile outline */}
        <Rect
          x={padding}
          y={padding}
          width={originalWidth * scale}
          height={originalHeight * scale}
          fill="#E3F2FD"
          stroke="#2196F3"
          strokeWidth={1}
        />
        
        {/* Cut tile */}
        <Rect
          x={padding}
          y={padding}
          width={tile.width * scale}
          height={tile.height * scale}
          fill="#2196F3"
          stroke="#1565C0"
          strokeWidth={1}
        />
        
        {/* Cut lines */}
        {cutPath}
      </Svg>
    );
  };
  
  const renderCutTileGroup = ({ item }: { item: CutTileGroup }) => {
    if (!project || !project.tileConfig) return null;
    
    const originalWidth = project.tileConfig.width;
    const originalHeight = project.tileConfig.length;
    
    return (
      <View style={styles.cutTileCard}>
        <View style={styles.cutTileHeader}>
          <View>
            <Text style={styles.cutTileTitle}>
              {item.width.toFixed(2)} × {item.height.toFixed(2)} {project.unit}
            </Text>
            <Text style={styles.cutTileCount}>Quantity: {item.count}</Text>
          </View>
          <View style={styles.cutPercentage}>
            <Text style={styles.cutPercentageText}>
              {Math.round((1 - (item.width * item.height) / (originalWidth * originalHeight)) * 100)}% Cut
            </Text>
          </View>
        </View>
        
        <View style={styles.cutTilePreview}>
          {renderCutTilePreview(item.tiles[0], originalWidth, originalHeight)}
        </View>
        
        <View style={styles.cutInstructions}>
          <Text style={styles.cutInstructionsTitle}>Cutting Instructions:</Text>
          <Text style={styles.cutInstructionsText}>
            1. Mark a line at {item.width.toFixed(2)} {project.unit} from the left edge.
            {item.height < originalHeight && `\n2. Mark a line at ${item.height.toFixed(2)} ${project.unit} from the top edge.`}
            {'\n'}
            {item.width < originalWidth && item.height < originalHeight 
              ? '3. Make two straight cuts along the marked lines.'
              : '2. Make a straight cut along the marked line.'}
          </Text>
        </View>
      </View>
    );
  };
  
  const renderCuttingSummary = () => {
    if (!layoutResult) return null;
    
    return (
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Cutting Summary</Text>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Total Tiles:</Text>
          <Text style={styles.summaryValue}>{layoutResult.totalTiles}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Whole Tiles:</Text>
          <Text style={styles.summaryValue}>{layoutResult.wholeTiles}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Cut Tiles:</Text>
          <Text style={styles.summaryValue}>{layoutResult.cutTiles}</Text>
        </View>
        
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Unique Cuts:</Text>
          <Text style={styles.summaryValue}>{cutTileGroups.length}</Text>
        </View>
      </View>
    );
  };
  
  const renderCuttingTips = () => {
    return (
      <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>Cutting Tips</Text>
        
        <View style={styles.tipItem}>
          <Text style={styles.tipNumber}>1</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipText}>
              Always wear safety glasses and gloves when cutting tiles.
            </Text>
          </View>
        </View>
        
        <View style={styles.tipItem}>
          <Text style={styles.tipNumber}>2</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipText}>
              Use a tile cutter for straight cuts and a wet saw for complex cuts.
            </Text>
          </View>
        </View>
        
        <View style={styles.tipItem}>
          <Text style={styles.tipNumber}>3</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipText}>
              Measure twice, cut once. Double-check all measurements before cutting.
            </Text>
          </View>
        </View>
        
        <View style={styles.tipItem}>
          <Text style={styles.tipNumber}>4</Text>
          <View style={styles.tipContent}>
            <Text style={styles.tipText}>
              Cut tiles with the finished edge facing up to minimize chipping.
            </Text>
          </View>
        </View>
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Preparing cutting guide...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Cutting Guide</Text>
        {project && (
          <Text style={styles.subtitle}>{project.name}</Text>
        )}
      </View>
      
      {renderCuttingSummary()}
      
      <Text style={styles.sectionTitle}>Cut Tiles</Text>
      
      {cutTileGroups.length > 0 ? (
        <FlatList
          data={cutTileGroups}
          renderItem={renderCutTileGroup}
          keyExtractor={(item, index) => `cut-group-${index}`}
          scrollEnabled={false}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No cut tiles in this layout.</Text>
        </View>
      )}
      
      {renderCuttingTips()}
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Back to Layout</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => {
            if (project) {
              navigation.navigate('MaterialEstimate', { projectId: project.id });
            }
          }}
        >
          <Text style={[styles.buttonText, styles.primaryButtonText]}>Material Estimate</Text>
        </TouchableOpacity>
      </View>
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
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  summaryContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  summaryLabel: {
    fontSize: 16,
    color: '#666',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    margin: 16,
    marginBottom: 8,
    color: '#333',
  },
  cutTileCard: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 8,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    overflow: 'hidden',
  },
  cutTileHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cutTileTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  cutTileCount: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  cutPercentage: {
    backgroundColor: '#FF9800',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  cutPercentageText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 14,
  },
  cutTilePreview: {
    padding: 16,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  cutInstructions: {
    padding: 16,
  },
  cutInstructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  cutInstructionsText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  emptyContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 32,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  tipsContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tipsTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  tipItem: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#2196F3',
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    fontWeight: 'bold',
    marginRight: 12,
  },
  tipContent: {
    flex: 1,
  },
  tipText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    margin: 16,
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
  primaryButtonText: {
    color: 'white',
  },
});

export default CuttingGuideScreen; 