import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform,
  FlatList
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';

// Mock data for cutting guide
interface CutInstruction {
  id: string;
  tileNumber: number;
  width: number;
  height: number;
  cuts: {
    fromX: number;
    fromY: number;
    toX: number;
    toY: number;
  }[];
}

type CuttingGuideScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'CuttingGuide'>;
  route: RouteProp<RootStackParamList, 'CuttingGuide'>;
};

/**
 * CuttingGuide Screen for displaying tile cutting instructions
 */
const CuttingGuideScreen: React.FC<CuttingGuideScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('CuttingGuideScreen');
  const { projectId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [cutInstructions, setCutInstructions] = useState<CutInstruction[]>([]);
  const [selectedTile, setSelectedTile] = useState<string | null>(null);

  useEffect(() => {
    logger.log('CuttingGuide Screen mounted');
    logger.log('Project ID:', projectId);
    
    // Load cutting guide data
    loadCuttingGuideData();
    
    return () => {
      logger.log('CuttingGuide Screen unmounted');
    };
  }, [projectId]);

  const loadCuttingGuideData = async () => {
    try {
      setIsLoading(true);
      // TODO: Load actual cutting guide data from storage
      logger.log('Loading cutting guide data for project:', projectId);
      
      // Simulate loading with mock data
      setTimeout(() => {
        // Mock data
        const mockCutInstructions: CutInstruction[] = Array.from({ length: 10 }, (_, i) => ({
          id: `tile-${i + 1}`,
          tileNumber: i + 1,
          width: 30,
          height: 30,
          cuts: [
            {
              fromX: 0,
              fromY: Math.random() * 30,
              toX: 30,
              toY: Math.random() * 30
            }
          ]
        }));
        
        setCutInstructions(mockCutInstructions);
        setIsLoading(false);
      }, 1500);
    } catch (error: any) {
      logger.error(`Error loading cutting guide data: ${error.message}`);
      Alert.alert('Error', 'Failed to load cutting guide data. Please try again.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleContinue = () => {
    navigation.navigate('MaterialEstimate', { projectId });
  };

  const handleTileSelect = (tileId: string) => {
    setSelectedTile(tileId);
  };

  const renderTileItem = ({ item }: { item: CutInstruction }) => {
    const isSelected = selectedTile === item.id;
    
    return (
      <TouchableOpacity
        style={[styles.tileItem, isSelected && styles.selectedTileItem]}
        onPress={() => handleTileSelect(item.id)}
      >
        <Text style={styles.tileNumber}>Tile #{item.tileNumber}</Text>
        <View style={styles.tilePreview}>
          {/* Simple visualization of the cut */}
          <View style={styles.tileCutLine} />
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={handleBack}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cutting Guide</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>Generating cutting guide...</Text>
            </View>
          ) : (
            <>
              <View style={styles.instructionsContainer}>
                <Text style={styles.sectionTitle}>Cutting Instructions</Text>
                <Text style={styles.instructionsText}>
                  Select a tile from the list below to view detailed cutting instructions.
                  Follow the cutting lines precisely for the best results.
                </Text>
              </View>
              
              <View style={styles.tilesContainer}>
                <FlatList
                  data={cutInstructions}
                  renderItem={renderTileItem}
                  keyExtractor={(item) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tilesList}
                />
              </View>
              
              {selectedTile && (
                <View style={styles.selectedTileContainer}>
                  <Text style={styles.selectedTileTitle}>
                    Tile #{cutInstructions.find(t => t.id === selectedTile)?.tileNumber}
                  </Text>
                  
                  <View style={styles.cutInstructionsContainer}>
                    {/* TODO: Implement detailed cutting instructions */}
                    <Text style={styles.cutInstructionsText}>
                      1. Mark the cutting line as shown in the diagram.
                    </Text>
                    <Text style={styles.cutInstructionsText}>
                      2. Use a tile cutter to make a straight cut along the line.
                    </Text>
                    <Text style={styles.cutInstructionsText}>
                      3. Smooth any rough edges with sandpaper.
                    </Text>
                  </View>
                </View>
              )}
              
              <View style={styles.buttonContainer}>
                <Button
                  title="Continue to Material Estimate"
                  onPress={handleContinue}
                  style={styles.continueButton}
                />
              </View>
            </>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    backgroundColor: theme.colors.background
  },
  header: {
    width: '100%',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 2,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
      }
    })
  },
  backButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.md,
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  headerRight: {
    width: 40, // Same width as back button for alignment
  },
  content: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  instructionsContainer: {
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  instructionsText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    lineHeight: 22,
  },
  tilesContainer: {
    marginBottom: theme.spacing.lg,
  },
  tilesList: {
    paddingHorizontal: theme.spacing.lg,
  },
  tileItem: {
    width: 120,
    height: 120,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    marginRight: theme.spacing.md,
    padding: theme.spacing.md,
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedTileItem: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  tileNumber: {
    fontSize: theme.typography.fontSize.sm,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  tilePreview: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tileCutLine: {
    width: '100%',
    height: 2,
    backgroundColor: theme.colors.error,
    transform: [{ rotate: '45deg' }],
  },
  selectedTileContainer: {
    flex: 1,
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  selectedTileTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  cutInstructionsContainer: {
    marginTop: theme.spacing.md,
  },
  cutInstructionsText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
    lineHeight: 22,
  },
  buttonContainer: {
    padding: theme.spacing.lg,
    paddingTop: 0,
  },
  continueButton: {
    width: '100%',
  },
});

export default CuttingGuideScreen; 