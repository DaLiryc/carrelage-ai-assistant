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
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';

// Mock data for material estimate
interface MaterialEstimate {
  totalTiles: number;
  wholeTiles: number;
  cutTiles: number;
  wastagePercentage: number;
  additionalTiles: number;
  recommendedPurchase: number;
  groutKg: number;
  adhesiveKg: number;
  estimatedCost: {
    tiles: number;
    grout: number;
    adhesive: number;
    total: number;
  };
}

type MaterialEstimateScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'MaterialEstimate'>;
  route: RouteProp<RootStackParamList, 'MaterialEstimate'>;
};

/**
 * MaterialEstimate Screen for displaying material requirements and cost estimates
 */
const MaterialEstimateScreen: React.FC<MaterialEstimateScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('MaterialEstimateScreen');
  const { projectId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [estimate, setEstimate] = useState<MaterialEstimate | null>(null);

  useEffect(() => {
    logger.log('MaterialEstimate Screen mounted');
    logger.log('Project ID:', projectId);
    
    // Load material estimate data
    loadMaterialEstimate();
    
    return () => {
      logger.log('MaterialEstimate Screen unmounted');
    };
  }, [projectId]);

  const loadMaterialEstimate = async () => {
    try {
      setIsLoading(true);
      // TODO: Load actual material estimate data from storage
      logger.log('Loading material estimate for project:', projectId);
      
      // Simulate loading with mock data
      setTimeout(() => {
        // Mock data
        const mockEstimate: MaterialEstimate = {
          totalTiles: 48,
          wholeTiles: 36,
          cutTiles: 12,
          wastagePercentage: 10,
          additionalTiles: 5,
          recommendedPurchase: 53,
          groutKg: 5.2,
          adhesiveKg: 15.5,
          estimatedCost: {
            tiles: 530,
            grout: 26,
            adhesive: 62,
            total: 618
          }
        };
        
        setEstimate(mockEstimate);
        setIsLoading(false);
      }, 1500);
    } catch (error: any) {
      logger.error(`Error loading material estimate: ${error.message}`);
      Alert.alert('Error', 'Failed to load material estimate. Please try again.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleExport = () => {
    navigation.navigate('Export', { projectId });
  };

  // Render a material estimate item
  const renderEstimateItem = (label: string, value: string | number, unit?: string) => (
    <View style={styles.estimateItem}>
      <Text style={styles.estimateLabel}>{label}</Text>
      <Text style={styles.estimateValue}>
        {value}{unit ? ` ${unit}` : ''}
      </Text>
    </View>
  );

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
        <ScrollView 
          style={styles.scrollContainer} 
          contentContainerStyle={styles.contentContainer}
          bounces={false}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>Calculating material requirements...</Text>
            </View>
          ) : estimate ? (
            <>
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Tile Requirements</Text>
                {renderEstimateItem('Total tiles needed', estimate.totalTiles, 'pcs')}
                {renderEstimateItem('Whole tiles', estimate.wholeTiles, 'pcs')}
                {renderEstimateItem('Cut tiles', estimate.cutTiles, 'pcs')}
                {renderEstimateItem('Wastage allowance', estimate.wastagePercentage, '%')}
                {renderEstimateItem('Additional tiles', estimate.additionalTiles, 'pcs')}
                <View style={styles.divider} />
                {renderEstimateItem('Recommended purchase', estimate.recommendedPurchase, 'pcs')}
              </View>
              
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Additional Materials</Text>
                {renderEstimateItem('Grout required', estimate.groutKg, 'kg')}
                {renderEstimateItem('Adhesive required', estimate.adhesiveKg, 'kg')}
              </View>
              
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Cost Estimate</Text>
                {renderEstimateItem('Tiles', `$${estimate.estimatedCost.tiles.toFixed(2)}`)}
                {renderEstimateItem('Grout', `$${estimate.estimatedCost.grout.toFixed(2)}`)}
                {renderEstimateItem('Adhesive', `$${estimate.estimatedCost.adhesive.toFixed(2)}`)}
                <View style={styles.divider} />
                <View style={styles.totalCostContainer}>
                  <Text style={styles.totalCostLabel}>Total Estimated Cost</Text>
                  <Text style={styles.totalCostValue}>
                    ${estimate.estimatedCost.total.toFixed(2)}
                  </Text>
                </View>
              </View>
              
              <View style={styles.noteContainer}>
                <Text style={styles.noteText}>
                  Note: This is an estimate based on your project specifications. 
                  Actual requirements may vary. We recommend purchasing slightly more 
                  materials than estimated to account for unexpected needs.
                </Text>
              </View>
              
              <View style={styles.buttonContainer}>
                <Button
                  title="Export Estimate"
                  onPress={handleExport}
                  style={styles.exportButton}
                  icon="document-text-outline"
                />
              </View>
            </>
          ) : (
            <View style={styles.errorContainer}>
              <Ionicons name="alert-circle-outline" size={48} color={theme.colors.error} />
              <Text style={styles.errorText}>
                Failed to generate material estimate. Please try again.
              </Text>
              <Button
                title="Retry"
                onPress={loadMaterialEstimate}
                style={styles.retryButton}
              />
            </View>
          )}
        </ScrollView>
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
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    minHeight: 300,
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    ...Platform.select({
      android: {
        elevation: 1,
      },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 1,
      }
    })
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  estimateItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: theme.spacing.sm,
  },
  estimateLabel: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  estimateValue: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: '500',
    color: theme.colors.text,
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
    marginVertical: theme.spacing.md,
  },
  totalCostContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: theme.spacing.sm,
  },
  totalCostLabel: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  totalCostValue: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.primary,
  },
  noteContainer: {
    marginBottom: theme.spacing.lg,
  },
  noteText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    fontStyle: 'italic',
    lineHeight: 20,
  },
  buttonContainer: {
    marginTop: theme.spacing.md,
  },
  exportButton: {
    width: '100%',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.xl,
    minHeight: 300,
  },
  errorText: {
    marginTop: theme.spacing.md,
    marginBottom: theme.spacing.lg,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.error,
    textAlign: 'center',
  },
  retryButton: {
    minWidth: 120,
  },
});

export default MaterialEstimateScreen; 