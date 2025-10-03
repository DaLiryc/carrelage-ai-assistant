import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Platform
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { generateCuttingGuide, CutInstruction, CuttingGuideData } from '../../utils/cuttingGuide/CuttingGuideGenerator';

type CuttingGuideScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'CuttingGuide'>;
  route: RouteProp<RootStackParamList, 'CuttingGuide'>;
};

/**
 * CuttingGuide Screen for displaying tile cutting instructions
 */
const CuttingGuideScreen: React.FC<CuttingGuideScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('CuttingGuideScreen');
  const { projectData } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [cuttingGuideData, setCuttingGuideData] = useState<CuttingGuideData | null>(null);
  const [selectedTile, setSelectedTile] = useState<string | null>(null);

  useEffect(() => {
    logger.log('CuttingGuide Screen mounted');
    logger.log('Project Data:', projectData);

    // Load cutting guide data
    loadCuttingGuideData();

    return () => {
      logger.log('CuttingGuide Screen unmounted');
    };
  }, [projectData]);

  const loadCuttingGuideData = async () => {
    try {
      setIsLoading(true);
      logger.log('Loading cutting guide data for project:', projectData.name);

      // Generate real cutting guide data
      const guideData = generateCuttingGuide(projectData);
      setCuttingGuideData(guideData);
      setIsLoading(false);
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
    navigation.navigate('MaterialEstimate', { projectData });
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
          <Text style={styles.tileInfo}>
            {item.cutSize.width}×{item.cutSize.height}
          </Text>
          <Text style={[styles.cutType, { color: getCutTypeColor(item.cutType) }]}>
            {item.cutType}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const getCutTypeColor = (cutType: string) => {
    switch (cutType) {
      case 'straight': return theme.colors.primary;
      case 'diagonal': return theme.colors.error;
      case 'l-shape': return theme.colors.warning || '#ff9800';
      default: return theme.colors.textSecondary;
    }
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

                {cuttingGuideData && (
                  <View style={styles.summaryContainer}>
                    <Text style={styles.summaryTitle}>Cutting Summary</Text>
                    <View style={styles.summaryStats}>
                      <Text style={styles.summaryText}>
                        Total Tiles: {cuttingGuideData.totalTiles}
                      </Text>
                      <Text style={styles.summaryText}>
                        Whole Tiles: {cuttingGuideData.wholeTiles}
                      </Text>
                      <Text style={styles.summaryText}>
                        Cut Tiles: {cuttingGuideData.cutTiles}
                      </Text>
                      <Text style={styles.summaryText}>
                        Total Cuts: {cuttingGuideData.summary.totalCuts}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
              
              <View style={styles.tilesContainer}>
                <FlatList
                  data={cuttingGuideData?.instructions || []}
                  renderItem={renderTileItem}
                  keyExtractor={(item: CutInstruction) => item.id}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.tilesList}
                />
              </View>

              {selectedTile && cuttingGuideData && (
                <View style={styles.selectedTileContainer}>
                  <Text style={styles.selectedTileTitle}>
                    Tile #{cuttingGuideData.instructions.find((t: CutInstruction) => t.id === selectedTile)?.tileNumber}
                  </Text>
                  
                  <View style={styles.cutInstructionsContainer}>
                    {cuttingGuideData.instructions
                      .filter(instruction => instruction.id === selectedTile)
                      .map((instruction) => (
                        <View key={instruction.id}>
                          <Text style={styles.cutInstructionsTitle}>
                            Cutting Instructions for Tile #{instruction.tileNumber}
                          </Text>
                          <Text style={styles.cutInstructionsText}>
                            Original Size: {instruction.originalSize.width} × {instruction.originalSize.height}
                          </Text>
                          <Text style={styles.cutInstructionsText}>
                            Cut Size: {instruction.cutSize.width} × {instruction.cutSize.height}
                          </Text>
                          <Text style={styles.cutInstructionsText}>
                            Cut Type: {instruction.cutType.charAt(0).toUpperCase() + instruction.cutType.slice(1)}
                          </Text>

                          {instruction.instructions.map((step, index) => (
                            <Text key={index} style={styles.cutInstructionsText}>
                              {index + 1}. {step}
                            </Text>
                          ))}

                          {instruction.cutLines.length > 0 && (
                            <Text style={styles.cutInstructionsText}>
                              Cut Lines: {instruction.cutLines.length} line(s) to cut
                            </Text>
                          )}
                        </View>
                      ))}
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
  tileInfo: {
    fontSize: theme.typography.fontSize.xs,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  cutType: {
    fontSize: theme.typography.fontSize.xs,
    fontWeight: 'bold',
    textTransform: 'capitalize',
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
  cutInstructionsTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  summaryContainer: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  summaryTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  summaryStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
    minWidth: '45%',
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