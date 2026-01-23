/**
 * MaterialEstimateScreen.tsx
 * 
 * This screen calculates and displays material estimates based on room dimensions and tile configuration.
 * It shows the total number of tiles needed, cost estimates, and allows users to adjust quantities and prices.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { List, Divider, Card } from 'react-native-paper';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/shared/Button';
import { useLogger } from '../utils/Logger';
import theme from '../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { TileConfig } from '../types/tileConfig';
import { shareMaterialEstimate } from '../utils/export/ExportUtils';

type MaterialEstimateScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'MaterialEstimate'>;
  route: RouteProp<RootStackParamList, 'MaterialEstimate'>;
};

/**
 * MaterialEstimate Screen for calculating and displaying material needs and costs
 */
const MaterialEstimateScreen: React.FC<MaterialEstimateScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MaterialEstimateScreen');
  const { projectId } = route.params;
  
  const [isLoading, setIsLoading] = useState(true);
  const [config, setConfig] = useState<TileConfig | null>(null);
  const [roomDimensions, setRoomDimensions] = useState({
    width: 3.0,
    length: 4.0,
  });
  
  // Material pricing state
  const [tilePricePerUnit, setTilePricePerUnit] = useState('5.99');
  const [groutPricePerKg, setGroutPricePerKg] = useState('8.99');
  const [adhesivePricePerKg, setAdhesivePricePerKg] = useState('7.49');
  
  // Waste factor (percentage)
  const [wasteFactor, setWasteFactor] = useState('10');

  useEffect(() => {
    logger.log('MaterialEstimate Screen mounted');
    
    // In a real app, we would load the project data and config from storage
    // For now, we'll use dummy data
    setTimeout(() => {
      setConfig({
        pattern: 'grid',
        tileColor: '#FFFFFF',
        groutColor: '#CCCCCC',
        tileWidth: '30',
        tileHeight: '30',
        groutWidth: '3.0',
      });
      setIsLoading(false);
    }, 500);
    
    return () => {
      logger.log('MaterialEstimate Screen unmounted');
    };
  }, [projectId]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleSave = () => {
    Alert.alert(
      'Estimate Saved',
      'Your material estimate has been saved successfully.',
      [{ text: 'OK', onPress: () => navigation.navigate('Home') }]
    );
  };

  const handleExport = async () => {
    if (!materialEstimates) return;

    const projectName = config?.pattern ? `Tile Project - ${config.pattern.charAt(0).toUpperCase() + config.pattern.slice(1)}` : 'Tile Project';

    Alert.alert(
      'Share Material Estimate',
      'How would you like to share this estimate?',
      [
        {
          text: 'Share as Text',
          onPress: async () => {
            try {
              await shareMaterialEstimate(
                {
                  tiles: {
                    totalCount: materialEstimates.totalTilesWithWaste,
                    fullCount: materialEstimates.fullTiles,
                    cutCount: materialEstimates.partialTiles,
                    totalCost: materialEstimates.tileCost,
                  },
                  grout: {
                    weightKg: materialEstimates.groutWeight,
                    bagsNeeded: Math.ceil(materialEstimates.groutWeight / 5),
                    totalCost: materialEstimates.groutCost,
                  },
                  adhesive: {
                    weightKg: materialEstimates.adhesiveNeeded,
                    bagsNeeded: Math.ceil(materialEstimates.adhesiveNeeded / 5),
                    totalCost: materialEstimates.adhesiveCost,
                  },
                  spacers: {
                    count: Math.ceil(materialEstimates.totalTilesWithWaste / 10),
                    packsNeeded: Math.ceil(Math.ceil(materialEstimates.totalTilesWithWaste / 10) / 100),
                  },
                  totalCost: materialEstimates.totalCost,
                  wastePercentage: parseFloat(wasteFactor),
                },
                projectName
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to share material estimate. Please try again.');
            }
          }
        },
        {
          text: 'Share via Email',
          onPress: async () => {
            try {
              await shareMaterialEstimate(
                {
                  tiles: {
                    totalCount: materialEstimates.totalTilesWithWaste,
                    fullCount: materialEstimates.fullTiles,
                    cutCount: materialEstimates.partialTiles,
                    totalCost: materialEstimates.tileCost,
                  },
                  grout: {
                    weightKg: materialEstimates.groutWeight,
                    bagsNeeded: Math.ceil(materialEstimates.groutWeight / 5),
                    totalCost: materialEstimates.groutCost,
                  },
                  adhesive: {
                    weightKg: materialEstimates.adhesiveNeeded,
                    bagsNeeded: Math.ceil(materialEstimates.adhesiveNeeded / 5),
                    totalCost: materialEstimates.adhesiveCost,
                  },
                  spacers: {
                    count: Math.ceil(materialEstimates.totalTilesWithWaste / 10),
                    packsNeeded: Math.ceil(Math.ceil(materialEstimates.totalTilesWithWaste / 10) / 100),
                  },
                  totalCost: materialEstimates.totalCost,
                  wastePercentage: parseFloat(wasteFactor),
                },
                projectName
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to open email. Please try again.');
            }
          }
        },
        {
          text: 'Copy to Clipboard',
          onPress: async () => {
            try {
              await shareMaterialEstimate(
                {
                  tiles: {
                    totalCount: materialEstimates.totalTilesWithWaste,
                    fullCount: materialEstimates.fullTiles,
                    cutCount: materialEstimates.partialTiles,
                    totalCost: materialEstimates.tileCost,
                  },
                  grout: {
                    weightKg: materialEstimates.groutWeight,
                    bagsNeeded: Math.ceil(materialEstimates.groutWeight / 5),
                    totalCost: materialEstimates.groutCost,
                  },
                  adhesive: {
                    weightKg: materialEstimates.adhesiveNeeded,
                    bagsNeeded: Math.ceil(materialEstimates.adhesiveNeeded / 5),
                    totalCost: materialEstimates.adhesiveCost,
                  },
                  spacers: {
                    count: Math.ceil(materialEstimates.totalTilesWithWaste / 10),
                    packsNeeded: Math.ceil(Math.ceil(materialEstimates.totalTilesWithWaste / 10) / 100),
                  },
                  totalCost: materialEstimates.totalCost,
                  wastePercentage: parseFloat(wasteFactor),
                },
                projectName
              );
            } catch (error) {
              Alert.alert('Error', 'Failed to copy to clipboard. Please try again.');
            }
          }
        },
        { text: 'Cancel', style: 'cancel' }
      ]
    );
  };

  // Calculate material estimates
  const calculateMaterialEstimates = () => {
    if (!config) return null;
    
    const tileWidth = parseFloat(config.tileWidth);
    const tileHeight = parseFloat(config.tileHeight);
    const groutWidth = parseFloat(config.groutWidth) / 10; // Convert mm to cm
    
    // Room dimensions in cm
    const roomWidth = roomDimensions.width * 100;
    const roomLength = roomDimensions.length * 100;
    const roomArea = roomWidth * roomLength / 10000; // in m²
    
    // Calculate effective tile size including grout
    const effectiveTileWidth = tileWidth + groutWidth;
    const effectiveTileHeight = tileHeight + groutWidth;
    
    // Calculate number of tiles needed
    const widthTiles = Math.ceil(roomWidth / effectiveTileWidth);
    const lengthTiles = Math.ceil(roomLength / effectiveTileHeight);
    const totalTiles = widthTiles * lengthTiles;
    
    // Calculate edge cuts
    const lastWidthCut = roomWidth % effectiveTileWidth;
    const lastLengthCut = roomLength % effectiveTileHeight;
    
    // Calculate full and partial tiles
    const fullTiles = (widthTiles - (lastWidthCut > 0 ? 1 : 0)) * 
                      (lengthTiles - (lastLengthCut > 0 ? 1 : 0));
    const partialTiles = totalTiles - fullTiles;
    
    // Apply waste factor
    const wasteFactorMultiplier = 1 + (parseFloat(wasteFactor) / 100);
    const totalTilesWithWaste = Math.ceil(totalTiles * wasteFactorMultiplier);
    
    // Calculate tile area
    const tileArea = (tileWidth * tileHeight) / 10000; // in m²
    const totalTileArea = totalTilesWithWaste * tileArea;
    
    // Calculate grout needed
    // Simplified calculation: grout volume = grout width * grout depth * total grout length
    const groutDepth = 1; // cm, typical depth
    const totalGroutLength = (widthTiles * roomLength + lengthTiles * roomWidth) / 100; // in meters
    const groutVolume = (groutWidth * groutDepth * totalGroutLength) / 1000; // in m³
    const groutDensity = 1600; // kg/m³, typical
    const groutWeight = groutVolume * groutDensity; // in kg
    
    // Calculate adhesive needed
    // Typical adhesive coverage: 2-5 kg/m²
    const adhesiveCoverage = 3.5; // kg/m²
    const adhesiveNeeded = roomArea * adhesiveCoverage; // in kg
    
    // Calculate costs
    const tileCost = totalTilesWithWaste * parseFloat(tilePricePerUnit);
    const groutCost = groutWeight * parseFloat(groutPricePerKg);
    const adhesiveCost = adhesiveNeeded * parseFloat(adhesivePricePerKg);
    const totalCost = tileCost + groutCost + adhesiveCost;
    
    return {
      roomArea,
      totalTiles,
      totalTilesWithWaste,
      fullTiles,
      partialTiles,
      groutWeight: Math.ceil(groutWeight),
      adhesiveNeeded: Math.ceil(adhesiveNeeded),
      tileCost,
      groutCost,
      adhesiveCost,
      totalCost,
      pattern: config.pattern,
    };
  };

  const materialEstimates = config ? calculateMaterialEstimates() : null;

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
          <Text style={styles.headerTitle}>Material Estimate</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Content */}
        {isLoading || !materialEstimates ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Calculating material estimates...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content}>
            <Card style={styles.summaryCard}>
              <Card.Title title="Project Summary" />
              <Card.Content>
                <Text style={styles.summaryText}>Room Area: {materialEstimates.roomArea.toFixed(2)} m²</Text>
                <Text style={styles.summaryText}>Pattern: {materialEstimates.pattern.charAt(0).toUpperCase() + materialEstimates.pattern.slice(1)}</Text>
                <Text style={styles.summaryText}>Waste Factor: {wasteFactor}%</Text>
              </Card.Content>
            </Card>

            <Card style={styles.materialCard}>
              <Card.Title title="Tile Requirements" />
              <Card.Content>
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Total Tiles Needed:</Text>
                  <Text style={styles.materialValue}>{materialEstimates.totalTilesWithWaste} tiles</Text>
                </View>
                <Divider style={styles.divider} />
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Full Tiles:</Text>
                  <Text style={styles.materialValue}>{materialEstimates.fullTiles} tiles</Text>
                </View>
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Partial Tiles:</Text>
                  <Text style={styles.materialValue}>{materialEstimates.partialTiles} tiles</Text>
                </View>
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Extra for Waste:</Text>
                  <Text style={styles.materialValue}>
                    {materialEstimates.totalTilesWithWaste - materialEstimates.totalTiles} tiles
                  </Text>
                </View>
              </Card.Content>
            </Card>

            <Card style={styles.materialCard}>
              <Card.Title title="Additional Materials" />
              <Card.Content>
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Grout Needed:</Text>
                  <Text style={styles.materialValue}>{materialEstimates.groutWeight} kg</Text>
                </View>
                <View style={styles.materialRow}>
                  <Text style={styles.materialLabel}>Adhesive Needed:</Text>
                  <Text style={styles.materialValue}>{materialEstimates.adhesiveNeeded} kg</Text>
                </View>
              </Card.Content>
            </Card>

            <Card style={styles.priceCard}>
              <Card.Title title="Price Estimates" />
              <Card.Content>
                <View style={styles.priceInputRow}>
                  <Text style={styles.priceLabel}>Tile Price (per unit):</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={tilePricePerUnit}
                    onChangeText={setTilePricePerUnit}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </View>
                <View style={styles.priceInputRow}>
                  <Text style={styles.priceLabel}>Grout Price (per kg):</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={groutPricePerKg}
                    onChangeText={setGroutPricePerKg}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </View>
                <View style={styles.priceInputRow}>
                  <Text style={styles.priceLabel}>Adhesive Price (per kg):</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={adhesivePricePerKg}
                    onChangeText={setAdhesivePricePerKg}
                    keyboardType="numeric"
                    placeholder="0.00"
                  />
                </View>
                <View style={styles.priceInputRow}>
                  <Text style={styles.priceLabel}>Waste Factor (%):</Text>
                  <TextInput
                    style={styles.priceInput}
                    value={wasteFactor}
                    onChangeText={setWasteFactor}
                    keyboardType="numeric"
                    placeholder="10"
                  />
                </View>

                <Divider style={styles.divider} />

                <View style={styles.costSummary}>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Tiles:</Text>
                    <Text style={styles.costValue}>${materialEstimates.tileCost.toFixed(2)}</Text>
                  </View>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Grout:</Text>
                    <Text style={styles.costValue}>${materialEstimates.groutCost.toFixed(2)}</Text>
                  </View>
                  <View style={styles.costRow}>
                    <Text style={styles.costLabel}>Adhesive:</Text>
                    <Text style={styles.costValue}>${materialEstimates.adhesiveCost.toFixed(2)}</Text>
                  </View>
                  <Divider style={styles.divider} />
                  <View style={styles.totalRow}>
                    <Text style={styles.totalLabel}>Total Estimated Cost:</Text>
                    <Text style={styles.totalValue}>${materialEstimates.totalCost.toFixed(2)}</Text>
                  </View>
                </View>
              </Card.Content>
            </Card>

            <View style={styles.buttonContainer}>
               <Button
                 title="Save Estimate"
                 onPress={handleSave}
                 style={styles.button}
                 accessibilityLabel="Save material estimate"
                 accessibilityRole="button"
               />
               <Button
                 title="Share"
                 onPress={handleExport}
                 style={[styles.button, styles.secondaryButton]}
                 textStyle={styles.secondaryButtonText}
                 accessibilityLabel="Share material estimate"
                 accessibilityRole="button"
               />
             </View>
          </ScrollView>
        )}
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
    padding: theme.spacing.lg,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  loadingText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  summaryCard: {
    marginBottom: theme.spacing.lg,
  },
  summaryText: {
    fontSize: 16,
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
  },
  materialCard: {
    marginBottom: theme.spacing.lg,
  },
  materialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  materialLabel: {
    fontSize: 16,
    color: theme.colors.text,
  },
  materialValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  priceCard: {
    marginBottom: theme.spacing.lg,
  },
  priceInputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  priceLabel: {
    fontSize: 16,
    color: theme.colors.text,
    flex: 2,
  },
  priceInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.sm,
    padding: theme.spacing.sm,
    fontSize: 16,
    textAlign: 'right',
  },
  divider: {
    marginVertical: theme.spacing.md,
  },
  costSummary: {
    marginTop: theme.spacing.md,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  costLabel: {
    fontSize: 16,
    color: theme.colors.text,
  },
  costValue: {
    fontSize: 16,
    color: theme.colors.text,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: theme.spacing.sm,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  buttonContainer: {
    alignItems: 'center',
    marginVertical: theme.spacing.xl,
  },
  button: {
    width: '100%',
    marginBottom: theme.spacing.md,
  },
  secondaryButton: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  secondaryButtonText: {
    color: theme.colors.primary,
  },
});

export default MaterialEstimateScreen; 