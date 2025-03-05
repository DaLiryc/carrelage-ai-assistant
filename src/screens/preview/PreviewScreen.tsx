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

type PreviewScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Preview'>;
  route: RouteProp<RootStackParamList, 'Preview'>;
};

/**
 * Preview Screen for visualizing the tile layout
 */
const PreviewScreen: React.FC<PreviewScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('PreviewScreen');
  const { projectId } = route.params;
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    logger.log('Preview Screen mounted');
    logger.log('Project ID:', projectId);
    
    // Load project data
    loadProjectData();
    
    return () => {
      logger.log('Preview Screen unmounted');
    };
  }, [projectId]);

  const loadProjectData = async () => {
    try {
      setIsLoading(true);
      // TODO: Load project data from storage
      logger.log('Loading project data for preview:', projectId);
      
      // Simulate loading for now
      setTimeout(() => {
        setIsLoading(false);
      }, 1500);
    } catch (error: any) {
      logger.error(`Error loading project data: ${error.message}`);
      Alert.alert('Error', 'Failed to load project data. Please try again.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleContinue = () => {
    navigation.navigate('CuttingGuide', { projectId });
  };

  const handleAdjustLayout = () => {
    // Navigate back to tile configuration
    navigation.navigate('TileConfig', { projectId });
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
          <Text style={styles.headerTitle}>Layout Preview</Text>
          <View style={styles.headerRight} />
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={theme.colors.primary} />
              <Text style={styles.loadingText}>Generating layout preview...</Text>
            </View>
          ) : (
            <>
              {/* Preview Canvas */}
              <View style={styles.previewContainer}>
                <Text style={styles.previewPlaceholder}>
                  Layout Preview
                </Text>
                {/* TODO: Implement actual layout preview canvas */}
              </View>
              
              {/* Controls */}
              <View style={styles.controlsContainer}>
                <Text style={styles.sectionTitle}>Layout Options</Text>
                
                {/* TODO: Add layout adjustment controls */}
                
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
  previewContainer: {
    flex: 2,
    backgroundColor: theme.colors.surface,
    margin: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  previewPlaceholder: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.textSecondary,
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