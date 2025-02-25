import React, { useState, useEffect } from 'react';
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
import { getProject, ProjectData } from '../../utils/storage/StorageUtils';
import { calculateOptimalLayout, LayoutResult } from '../../utils/calculations/LayoutOptimizer';
import { 
  calculateMaterialEstimate, 
  MaterialEstimate, 
  getDefaultMaterialPrices,
  MaterialPrices
} from '../../utils/calculations/MaterialCalculator';

type RootStackParamList = {
  Home: undefined;
  Preview: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
};

type MaterialEstimateScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'MaterialEstimate'>;
  route: RouteProp<RootStackParamList, 'MaterialEstimate'>;
};

const MaterialEstimateScreen: React.FC<MaterialEstimateScreenProps> = ({ navigation, route }) => {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [layoutResult, setLayoutResult] = useState<LayoutResult | null>(null);
  const [materialEstimate, setMaterialEstimate] = useState<MaterialEstimate | null>(null);
  const [materialPrices, setMaterialPrices] = useState<MaterialPrices>(getDefaultMaterialPrices());
  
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
          
          // Calculate material estimate
          const estimate = calculateMaterialEstimate(loadedProject, layout, materialPrices);
          setMaterialEstimate(estimate);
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
  
  const renderTileEstimate = () => {
    if (!materialEstimate) return null;
    
    const { tiles } = materialEstimate;
    
    return (
      <View style={styles.materialCard}>
        <View style={styles.materialCardHeader}>
          <Text style={styles.materialCardTitle}>Tiles</Text>
          <Text style={styles.materialCardCost}>${tiles.cost.toFixed(2)}</Text>
        </View>
        
        <View style={styles.materialCardContent}>
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Total Tiles:</Text>
            <Text style={styles.materialValue}>{tiles.totalCount}</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Whole Tiles:</Text>
            <Text style={styles.materialValue}>{tiles.wholeTiles}</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Cut Tiles:</Text>
            <Text style={styles.materialValue}>{tiles.cutTiles}</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Extra Tiles (10%):</Text>
            <Text style={styles.materialValue}>{tiles.totalCount - tiles.wholeTiles - tiles.cutTiles}</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Boxes Needed:</Text>
            <Text style={styles.materialValue}>{tiles.boxesNeeded} ({materialPrices.tilesPerBox} tiles/box)</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Price per Tile:</Text>
            <Text style={styles.materialValue}>${materialPrices.tilePrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderGroutEstimate = () => {
    if (!materialEstimate) return null;
    
    const { grout } = materialEstimate;
    
    return (
      <View style={styles.materialCard}>
        <View style={styles.materialCardHeader}>
          <Text style={styles.materialCardTitle}>Grout</Text>
          <Text style={styles.materialCardCost}>${grout.cost.toFixed(2)}</Text>
        </View>
        
        <View style={styles.materialCardContent}>
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Weight Needed:</Text>
            <Text style={styles.materialValue}>{grout.weightKg.toFixed(2)} kg</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Bags Needed:</Text>
            <Text style={styles.materialValue}>{grout.bagsNeeded} ({materialPrices.groutBagSize} kg/bag)</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Price per Bag:</Text>
            <Text style={styles.materialValue}>${materialPrices.groutPrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderAdhesiveEstimate = () => {
    if (!materialEstimate) return null;
    
    const { adhesive } = materialEstimate;
    
    return (
      <View style={styles.materialCard}>
        <View style={styles.materialCardHeader}>
          <Text style={styles.materialCardTitle}>Adhesive</Text>
          <Text style={styles.materialCardCost}>${adhesive.cost.toFixed(2)}</Text>
        </View>
        
        <View style={styles.materialCardContent}>
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Weight Needed:</Text>
            <Text style={styles.materialValue}>{adhesive.weightKg.toFixed(2)} kg</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Bags Needed:</Text>
            <Text style={styles.materialValue}>{adhesive.bagsNeeded} ({materialPrices.adhesiveBagSize} kg/bag)</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Price per Bag:</Text>
            <Text style={styles.materialValue}>${materialPrices.adhesivePrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderSpacersEstimate = () => {
    if (!materialEstimate) return null;
    
    const { spacers } = materialEstimate;
    
    return (
      <View style={styles.materialCard}>
        <View style={styles.materialCardHeader}>
          <Text style={styles.materialCardTitle}>Spacers</Text>
          <Text style={styles.materialCardCost}>${spacers.cost.toFixed(2)}</Text>
        </View>
        
        <View style={styles.materialCardContent}>
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Spacers Needed:</Text>
            <Text style={styles.materialValue}>{spacers.count}</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Packs Needed:</Text>
            <Text style={styles.materialValue}>{spacers.packsNeeded} ({materialPrices.spacersPerPack} spacers/pack)</Text>
          </View>
          
          <View style={styles.materialRow}>
            <Text style={styles.materialLabel}>Price per Pack:</Text>
            <Text style={styles.materialValue}>${materialPrices.spacersPrice.toFixed(2)}</Text>
          </View>
        </View>
      </View>
    );
  };
  
  const renderTotalCost = () => {
    if (!materialEstimate) return null;
    
    return (
      <View style={styles.totalCostContainer}>
        <Text style={styles.totalCostLabel}>Total Estimated Cost:</Text>
        <Text style={styles.totalCostValue}>${materialEstimate.totalCost.toFixed(2)}</Text>
      </View>
    );
  };
  
  const renderNotes = () => {
    return (
      <View style={styles.notesContainer}>
        <Text style={styles.notesTitle}>Notes</Text>
        <Text style={styles.notesText}>
          • Material estimates include recommended wastage and are adjusted based on tile pattern.
        </Text>
        <Text style={styles.notesText}>
          • Herringbone and diagonal patterns typically require more grout and adhesive than grid patterns.
        </Text>
        <Text style={styles.notesText}>
          • Larger tiles require more adhesive, while smaller tiles need more grout and spacers.
        </Text>
        <Text style={styles.notesText}>
          • Actual quantities may vary based on specific installation requirements and techniques.
        </Text>
        <Text style={styles.notesText}>
          • Prices are estimates and may vary by location and supplier.
        </Text>
      </View>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Calculating material estimates...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Material Estimate</Text>
        {project && (
          <Text style={styles.subtitle}>{project.name}</Text>
        )}
      </View>
      
      <View style={styles.summaryContainer}>
        <Text style={styles.summaryTitle}>Project Summary</Text>
        
        {project && project.tileConfig && (
          <View style={styles.summaryContent}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Room Type:</Text>
              <Text style={styles.summaryValue}>{project.roomType}</Text>
            </View>
            
            {'width' in project.dimensions && 'length' in project.dimensions ? (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Dimensions:</Text>
                <Text style={styles.summaryValue}>
                  {project.dimensions.width} x {project.dimensions.length} {project.unit}
                </Text>
              </View>
            ) : (
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Area:</Text>
                <Text style={styles.summaryValue}>
                  {('area' in project.dimensions) ? project.dimensions.area : 'N/A'} square {project.unit}
                </Text>
              </View>
            )}
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tile Size:</Text>
              <Text style={styles.summaryValue}>
                {project.tileConfig.width} x {project.tileConfig.length} {project.unit}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Tile Pattern:</Text>
              <Text style={styles.summaryValue}>
                {project.tileConfig.pattern.charAt(0).toUpperCase() + project.tileConfig.pattern.slice(1)}
              </Text>
            </View>
            
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Grout Width:</Text>
              <Text style={styles.summaryValue}>
                {project.tileConfig.groutWidth} {project.unit}
              </Text>
            </View>
          </View>
        )}
      </View>
      
      <Text style={styles.sectionTitle}>Material Estimates</Text>
      
      {renderTileEstimate()}
      {renderGroutEstimate()}
      {renderAdhesiveEstimate()}
      {renderSpacersEstimate()}
      
      {renderTotalCost()}
      {renderNotes()}
      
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
              navigation.navigate('Export', { projectId: project.id });
            }
          }}
        >
          <Text style={[styles.buttonText, styles.primaryButtonText]}>Export Estimate</Text>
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
  summaryContent: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#eee',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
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
  materialCard: {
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
  materialCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  materialCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  materialCardCost: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#4CAF50',
  },
  materialCardContent: {
    padding: 16,
  },
  materialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  materialLabel: {
    fontSize: 16,
    color: '#666',
  },
  materialValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  totalCostContainer: {
    backgroundColor: '#4CAF50',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalCostLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: 'white',
  },
  totalCostValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  notesContainer: {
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
  notesTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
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
    backgroundColor: '#FF9800',
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#333',
  },
  primaryButtonText: {
    color: 'white',
  },
});

export default MaterialEstimateScreen; 