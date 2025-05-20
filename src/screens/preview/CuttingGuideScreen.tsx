import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Platform,
  ActivityIndicator,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { List } from 'react-native-paper';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import { TileConfig } from '../../types/tileConfig';
import RoomLayoutVisualization from '../../components/visualizations/RoomLayoutVisualization';

type CuttingGuideScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'CuttingGuide'>;
  route: RouteProp<RootStackParamList, 'CuttingGuide'>;
};

/**
 * CuttingGuide Screen for showing how to cut tiles for the layout
 */
const CuttingGuideScreen: React.FC<CuttingGuideScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('CuttingGuideScreen');
  const { projectId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [config, setConfig] = useState<TileConfig | null>(null);
  const [roomDimensions, setRoomDimensions] = useState({
    width: 3.0,
    length: 4.0,
  });
  const [visualizationVisible, setVisualizationVisible] = useState<boolean>(false);

  useEffect(() => {
    logger.log('CuttingGuide Screen mounted');
    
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
      logger.log('CuttingGuide Screen unmounted');
    };
  }, [projectId]);

  const handleBack = () => {
    navigation.goBack();
  };

  const handleNext = () => {
    navigation.navigate('MaterialEstimate', { projectId });
  };

  const toggleVisualization = () => {
    setVisualizationVisible(!visualizationVisible);
  };

  // Calculate cutting information
  const calculateCuttingInfo = () => {
    if (!config) return null;
    
    const tileWidth = parseFloat(config.tileWidth);
    const tileHeight = parseFloat(config.tileHeight);
    const groutWidth = parseFloat(config.groutWidth) / 10; // Convert mm to cm
    
    // Room dimensions in cm
    const roomWidth = roomDimensions.width * 100;
    const roomLength = roomDimensions.length * 100;
    
    // Calculate effective tile size including grout
    // Only add grout width once between tiles
    const effectiveTileWidth = tileWidth + groutWidth;
    const effectiveTileHeight = tileHeight + groutWidth;
    
    // Calculate number of tiles needed
    // We need to account for the grout at the edges
    const widthTiles = Math.ceil((roomWidth - groutWidth) / effectiveTileWidth);
    const lengthTiles = Math.ceil((roomLength - groutWidth) / effectiveTileHeight);
    
    // Calculate edge cuts
    // For the last tile, we don't need to add grout width
    const widthCovered = (widthTiles - 1) * effectiveTileWidth + tileWidth + groutWidth;
    const lengthCovered = (lengthTiles - 1) * effectiveTileHeight + tileHeight + groutWidth;
    
    const lastWidthCut = widthCovered - roomWidth;
    const lastLengthCut = lengthCovered - roomLength;
    
    return {
      roomWidth,
      roomLength,
      tileWidth,
      tileHeight,
      groutWidth,
      widthTiles,
      lengthTiles,
      lastWidthCut: lastWidthCut > 0 ? lastWidthCut : 0,
      lastLengthCut: lastLengthCut > 0 ? lastLengthCut : 0,
      pattern: config.pattern,
    };
  };

  const cuttingInfo = config ? calculateCuttingInfo() : null;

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
        {isLoading || !cuttingInfo ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Calculating cutting pattern...</Text>
          </View>
        ) : (
          <ScrollView style={styles.content}>
            <View style={styles.infoContainer}>
              <Text style={styles.subtitle}>Room Dimensions</Text>
              <Text style={styles.info}>Width: {roomDimensions.width}m ({cuttingInfo.roomWidth}cm)</Text>
              <Text style={styles.info}>Length: {roomDimensions.length}m ({cuttingInfo.roomLength}cm)</Text>
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.subtitle}>Tile Dimensions</Text>
              <Text style={styles.info}>Width: {cuttingInfo.tileWidth}cm</Text>
              <Text style={styles.info}>Height: {cuttingInfo.tileHeight}cm</Text>
              <Text style={styles.info}>Grout Width: {cuttingInfo.groutWidth}cm</Text>
            </View>

            <View style={styles.infoContainer}>
              <Text style={styles.subtitle}>Cutting Instructions</Text>
              
              <List.Section>
                <List.Subheader>Width-wise Cuts</List.Subheader>
                <List.Item
                  title={`Number of full tiles: ${cuttingInfo.widthTiles - (cuttingInfo.lastWidthCut > 0 ? 1 : 0)}`}
                  description={`Full tile width: ${cuttingInfo.tileWidth}cm`}
                />
                {cuttingInfo.lastWidthCut > 0 && (
                  <List.Item
                    title="Edge cut needed"
                    description={`Cut tile to ${cuttingInfo.lastWidthCut.toFixed(1)}cm`}
                  />
                )}

                <List.Subheader>Length-wise Cuts</List.Subheader>
                <List.Item
                  title={`Number of full tiles: ${cuttingInfo.lengthTiles - (cuttingInfo.lastLengthCut > 0 ? 1 : 0)}`}
                  description={`Full tile height: ${cuttingInfo.tileHeight}cm`}
                />
                {cuttingInfo.lastLengthCut > 0 && (
                  <List.Item
                    title="Edge cut needed"
                    description={`Cut tile to ${cuttingInfo.lastLengthCut.toFixed(1)}cm`}
                  />
                )}

                {cuttingInfo.pattern === 'diagonal' && (
                  <>
                    <List.Subheader>Diagonal Cuts</List.Subheader>
                    <List.Item
                      title="Corner cuts needed"
                      description="Cut tiles at 45° angle for corners"
                    />
                  </>
                )}

                {cuttingInfo.pattern === 'brick' && (
                  <>
                    <List.Subheader>Brick Pattern Cuts</List.Subheader>
                    <List.Item
                      title="Half tiles needed"
                      description="Cut tiles in half for alternating rows"
                    />
                  </>
                )}
                
                {cuttingInfo.pattern === 'herringbone' && (
                  <>
                    <List.Subheader>Herringbone Pattern Cuts</List.Subheader>
                    <List.Item
                      title="Edge cuts needed"
                      description="Cut tiles at 45° angle for edges"
                    />
                  </>
                )}
              </List.Section>
            </View>

            <View style={styles.warningContainer}>
              <Text style={styles.warningTitle}>Safety Reminders</Text>
              <Text style={styles.warningText}>• Always wear safety glasses and gloves</Text>
              <Text style={styles.warningText}>• Use appropriate tile cutting tools</Text>
              <Text style={styles.warningText}>• Work in a well-ventilated area</Text>
              <Text style={styles.warningText}>• Keep work area clean and organized</Text>
            </View>

            <View style={styles.buttonContainer}>
              <Button
                title="Next: Material Estimate"
                onPress={handleNext}
                style={styles.button}
              />
            </View>

            {/* Visualization toggle button */}
            <Button 
              title={visualizationVisible ? "Hide Room Layout" : "Show Room Layout"} 
              onPress={toggleVisualization} 
              variant="outline"
              icon={visualizationVisible ? "eye-off" : "eye"}
              style={styles.visualizationToggle}
            />
            
            {/* Room Layout Visualization */}
            {visualizationVisible && config && (
              <View style={styles.visualizationContainer}>
                <RoomLayoutVisualization
                  roomWidth={roomDimensions.width}
                  roomLength={roomDimensions.length}
                  config={config}
                  width={Dimensions.get('window').width - 48}
                  height={300}
                  showCuttingLines={true}
                  showDimensions={true}
                />
              </View>
            )}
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
  subtitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  infoContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  info: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  warningContainer: {
    backgroundColor: '#fff3e0',
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: '#ffcc80',
  },
  warningTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e65100',
    marginBottom: theme.spacing.md,
  },
  warningText: {
    fontSize: 16,
    color: '#e65100',
    marginBottom: theme.spacing.sm,
  },
  buttonContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  button: {
    width: '100%',
  },
  visualizationToggle: {
    marginVertical: theme.spacing.md,
  },
  visualizationContainer: {
    height: 300,
    marginBottom: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  scrollContent: {
    padding: theme.spacing.lg,
  },
  infoSection: {
    marginBottom: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.sm,
  },
  infoLabel: {
    fontSize: 16,
    color: theme.colors.textSecondary,
  },
  infoValue: {
    fontSize: 16,
    color: theme.colors.text,
  },
})

export default CuttingGuideScreen; 