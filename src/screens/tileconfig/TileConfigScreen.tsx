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
import TextInput from '../../components/shared/TextInput';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';

type TileConfigScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'TileConfig'>;
  route: RouteProp<RootStackParamList, 'TileConfig'>;
};

/**
 * TileConfig Screen for configuring tile specifications
 */
const TileConfigScreen: React.FC<TileConfigScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('TileConfigScreen');
  const { projectId } = route.params || {};
  const [isLoading, setIsLoading] = useState(false);
  
  // Tile configuration state
  const [tileWidth, setTileWidth] = useState('');
  const [tileHeight, setTileHeight] = useState('');
  const [tileThickness, setTileThickness] = useState('');
  const [groutWidth, setGroutWidth] = useState('');
  const [tileColor, setTileColor] = useState('#FFFFFF');
  const [groutColor, setGroutColor] = useState('#CCCCCC');

  useEffect(() => {
    logger.log('TileConfig Screen mounted');
    logger.log('Project ID:', projectId || 'No project ID provided');
    
    // Load existing tile configuration if available
    if (projectId) {
      loadTileConfiguration();
    }
    
    return () => {
      logger.log('TileConfig Screen unmounted');
    };
  }, [projectId]);

  const loadTileConfiguration = async () => {
    try {
      setIsLoading(true);
      // TODO: Load tile configuration from storage
      logger.log('Loading tile configuration for project:', projectId);
      
      // Simulate loading for now
      setTimeout(() => {
        setIsLoading(false);
      }, 1000);
    } catch (error: any) {
      logger.error(`Error loading tile configuration: ${error.message}`);
      Alert.alert('Error', 'Failed to load tile configuration. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      // Validate inputs
      if (!tileWidth || !tileHeight || !tileThickness || !groutWidth) {
        Alert.alert('Error', 'Please fill in all required fields.');
        return;
      }
      
      setIsLoading(true);
      
      // TODO: Save tile configuration to storage
      logger.log('Saving tile configuration for project:', projectId);
      
      // Simulate saving for now
      setTimeout(() => {
        setIsLoading(false);
        // Navigate to preview screen
        navigation.navigate('Preview', { projectId: projectId || 'temp-id' });
      }, 1000);
    } catch (error: any) {
      logger.error(`Error saving tile configuration: ${error.message}`);
      Alert.alert('Error', 'Failed to save tile configuration. Please try again.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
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
          <Text style={styles.headerTitle}>Tile Configuration</Text>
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
              <Text style={styles.loadingText}>Loading tile configuration...</Text>
            </View>
          ) : (
            <>
              <Text style={styles.sectionTitle}>Tile Dimensions</Text>
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Width (cm)"
                    value={tileWidth}
                    onChangeText={setTileWidth}
                    placeholder="e.g. 30"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Height (cm)"
                    value={tileHeight}
                    onChangeText={setTileHeight}
                    placeholder="e.g. 30"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <View style={styles.inputRow}>
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Thickness (mm)"
                    value={tileThickness}
                    onChangeText={setTileThickness}
                    placeholder="e.g. 8"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.inputContainer}>
                  <TextInput
                    label="Grout Width (mm)"
                    value={groutWidth}
                    onChangeText={setGroutWidth}
                    placeholder="e.g. 3"
                    keyboardType="numeric"
                  />
                </View>
              </View>
              
              <Text style={styles.sectionTitle}>Appearance</Text>
              {/* TODO: Add color pickers for tile and grout colors */}
              
              <Text style={styles.sectionTitle}>Pattern</Text>
              {/* TODO: Add pattern selection options */}
              
              <View style={styles.buttonContainer}>
                <Button
                  title="Save and Continue"
                  onPress={handleSave}
                  style={styles.button}
                  disabled={isLoading}
                />
              </View>
            </>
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
      web: {
        boxShadow: '0px 2px 4px rgba(0, 0, 0, 0.05)'
      },
      default: {
        elevation: 2,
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
  },
  loadingText: {
    marginTop: theme.spacing.md,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginTop: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  inputContainer: {
    flex: 1,
    marginRight: theme.spacing.md,
  },
  buttonContainer: {
    marginTop: theme.spacing.xl,
  },
  button: {
    width: '100%',
  },
});

export default TileConfigScreen; 