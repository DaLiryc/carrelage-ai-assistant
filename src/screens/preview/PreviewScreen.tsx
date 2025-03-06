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
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
// Only import Ionicons on native platforms
import { Ionicons } from '@expo/vector-icons';
import TilePreview from '../../components/tile/TilePreview';
import { TileConfig } from '../../types/tileConfig';

type PreviewScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Preview'>;
  route: RouteProp<RootStackParamList, 'Preview'>;
};

/**
 * Preview Screen for visualizing the tile layout
 */
const PreviewScreen: React.FC<PreviewScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('PreviewScreen');
  // Handle both cases: receiving config directly or projectId
  const routeParams = route.params as any; // Type assertion to handle both cases
  const [config, setConfig] = useState<TileConfig | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [previewWidth, setPreviewWidth] = useState(300);
  const [previewHeight, setPreviewHeight] = useState(300);

  useEffect(() => {
    logger.log('Preview Screen mounted');
    
    // Check if we received config directly or need to load it from projectId
    if (routeParams.config) {
      logger.log('Config received directly:', routeParams.config);
      setConfig(routeParams.config);
      // Simulate loading for a brief moment
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      
      return () => {
        clearTimeout(timer);
      };
    } else if (routeParams.projectId) {
      logger.log('ProjectId received, need to load config:', routeParams.projectId);
      // Here you would load the config from the project
      // For now, we'll use a default config
      const defaultConfig: TileConfig = {
        pattern: 'grid',
        tileColor: '#FFFFFF',
        groutColor: '#CCCCCC',
        tileWidth: '30',
        tileHeight: '30',
        groutWidth: '3',
      };
      
      setConfig(defaultConfig);
      // Simulate loading for a brief moment
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 500);
      
      return () => {
        clearTimeout(timer);
      };
    } else {
      // No config or projectId provided
      logger.error('No config or projectId provided');
      Alert.alert(
        'Error',
        'No tile configuration found. Please go back and try again.',
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    }
    
    return () => {
      logger.log('Preview Screen unmounted');
    };
  }, [routeParams]);

  // Handle preview container size measurement
  const onPreviewContainerLayout = (event: any) => {
    const { width, height } = event.nativeEvent.layout;
    setPreviewWidth(width - 32); // Subtract padding
    setPreviewHeight(height - 32); // Subtract padding
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleContinue = () => {
    // Navigate to cutting guide with the current config
    navigation.navigate('CuttingGuide', { projectId: routeParams.projectId || 'temp' });
  };

  const handleAdjustLayout = () => {
    // Navigate back to tile configuration
    navigation.goBack();
  };

  // Render back button differently for web and native
  const renderBackButton = () => {
    if (Platform.OS === 'web') {
      return (
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={handleBack}
          accessibilityLabel="Go back"
          accessibilityRole="button"
        >
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: theme.colors.primary
          }}>←</Text>
        </TouchableOpacity>
      );
    }
    
    return (
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={handleBack}
        accessibilityLabel="Go back"
        accessibilityRole="button"
      >
        <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
      </TouchableOpacity>
    );
  };

  // Use a View as container on web, SafeAreaView on native
  const Container = Platform.OS === 'web' ? View : SafeAreaView;

  return (
    <Container style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          {renderBackButton()}
          <Text style={styles.headerTitle}>Layout Preview</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading || !config ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>Generating layout preview...</Text>
            </View>
          ) : (
            <>
              {/* Preview Canvas */}
              <View 
                style={styles.previewContainer}
                onLayout={onPreviewContainerLayout}
              >
                <TilePreview 
                  config={config}
                  width={previewWidth}
                  height={previewHeight}
                />
              </View>
              
              {/* Controls */}
              <View style={styles.controlsContainer}>
                <Text style={styles.sectionTitle}>Layout Options</Text>
                
                <View style={styles.configSummary}>
                  <Text style={styles.configItem}>
                    <Text style={styles.configLabel}>Pattern: </Text>
                    {config.pattern.charAt(0).toUpperCase() + config.pattern.slice(1)}
                  </Text>
                  <Text style={styles.configItem}>
                    <Text style={styles.configLabel}>Tile Size: </Text>
                    {config.tileWidth} × {config.tileHeight} cm
                  </Text>
                  <Text style={styles.configItem}>
                    <Text style={styles.configLabel}>Grout Width: </Text>
                    {config.groutWidth} mm
                  </Text>
                </View>
                
                <View style={styles.buttonContainer}>
                  <Button
                    title="Adjust Layout"
                    onPress={handleAdjustLayout}
                    variant="outline"
                    style={styles.adjustButton}
                  />
                  <Button
                    title="Continue to Cutting Guide"
                    onPress={handleContinue}
                    style={styles.continueButton}
                  />
                </View>
              </View>
            </>
          )}
        </View>
      </View>
    </Container>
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
  previewContainer: {
    flex: 2,
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
    padding: 16,
  },
  configSummary: {
    marginVertical: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  configItem: {
    fontSize: theme.typography.fontSize.md,
    marginBottom: theme.spacing.sm,
    color: theme.colors.text,
  },
  configLabel: {
    fontWeight: 'bold',
  },
  controlsContainer: {
    flex: 1,
    padding: theme.spacing.lg,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  buttonContainer: {
    marginTop: theme.spacing.lg,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  adjustButton: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  continueButton: {
    flex: 1,
  },
});

export default PreviewScreen; 