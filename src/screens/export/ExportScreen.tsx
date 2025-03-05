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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import * as Sharing from 'expo-sharing';

type ExportScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Export'>;
  route: RouteProp<RootStackParamList, 'Export'>;
};

/**
 * Export Screen for exporting project data in various formats
 */
const ExportScreen: React.FC<ExportScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('ExportScreen');
  const { projectId } = route.params;
  const [isLoading, setIsLoading] = useState(true);
  const [projectName, setProjectName] = useState('');
  const [exportFormats, setExportFormats] = useState<string[]>([]);
  const [selectedFormat, setSelectedFormat] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    logger.log('Export Screen mounted');
    logger.log('Project ID:', projectId);
    
    // Load project data
    loadProjectData();
    
    return () => {
      logger.log('Export Screen unmounted');
    };
  }, [projectId]);

  const loadProjectData = async () => {
    try {
      setIsLoading(true);
      // TODO: Load actual project data from storage
      logger.log('Loading project data for export:', projectId);
      
      // Simulate loading with mock data
      setTimeout(() => {
        setProjectName('Kitchen Renovation');
        setExportFormats(['PDF', 'CSV', 'Image']);
        setSelectedFormat('PDF');
        setIsLoading(false);
      }, 1000);
    } catch (error: any) {
      logger.error(`Error loading project data: ${error.message}`);
      Alert.alert('Error', 'Failed to load project data. Please try again.');
      setIsLoading(false);
    }
  };

  const handleBack = () => {
    navigation.goBack();
  };

  const handleFormatSelect = (format: string) => {
    setSelectedFormat(format);
  };

  const handleExport = async () => {
    if (!selectedFormat) {
      Alert.alert('Error', 'Please select an export format.');
      return;
    }
    
    try {
      setIsExporting(true);
      logger.log(`Exporting project ${projectId} in ${selectedFormat} format`);
      
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulate sharing
      if (Platform.OS !== 'web') {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync('https://example.com/export.pdf', {
            dialogTitle: `${projectName} - Tile Cutting Guide`,
            mimeType: 'application/pdf',
            UTI: 'public.pdf'
          });
        } else {
          Alert.alert('Sharing not available', 'Sharing is not available on this device');
        }
      } else {
        // Web platform handling
        Alert.alert('Success', `Export completed in ${selectedFormat} format. Download started.`);
      }
      
      setIsExporting(false);
    } catch (error: any) {
      logger.error(`Error exporting project: ${error.message}`);
      Alert.alert('Error', 'Failed to export project. Please try again.');
      setIsExporting(false);
    }
  };

  const handleDone = () => {
    navigation.navigate('Home');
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
          <Text style={styles.headerTitle}>Export Project</Text>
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
              <Text style={styles.loadingText}>Loading export options...</Text>
            </View>
          ) : (
            <>
              <View style={styles.projectInfoContainer}>
                <Text style={styles.projectName}>{projectName}</Text>
                <Text style={styles.projectId}>Project ID: {projectId}</Text>
              </View>
              
              <Text style={styles.sectionTitle}>Export Format</Text>
              <View style={styles.formatsContainer}>
                {exportFormats.map((format) => (
                  <TouchableOpacity
                    key={format}
                    style={[
                      styles.formatOption,
                      selectedFormat === format && styles.selectedFormatOption
                    ]}
                    onPress={() => handleFormatSelect(format)}
                  >
                    <Ionicons
                      name={
                        format === 'PDF' ? 'document-text-outline' :
                        format === 'CSV' ? 'document-outline' :
                        'image-outline'
                      }
                      size={24}
                      color={selectedFormat === format ? theme.colors.primary : theme.colors.text}
                    />
                    <Text
                      style={[
                        styles.formatText,
                        selectedFormat === format && styles.selectedFormatText
                      ]}
                    >
                      {format}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              
              <View style={styles.exportInfoContainer}>
                <Text style={styles.exportInfoTitle}>What's included:</Text>
                <View style={styles.exportInfoItem}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                  <Text style={styles.exportInfoText}>Room measurements and layout</Text>
                </View>
                <View style={styles.exportInfoItem}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                  <Text style={styles.exportInfoText}>Tile specifications</Text>
                </View>
                <View style={styles.exportInfoItem}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                  <Text style={styles.exportInfoText}>Cutting guide with diagrams</Text>
                </View>
                <View style={styles.exportInfoItem}>
                  <Ionicons name="checkmark-circle" size={20} color={theme.colors.success} />
                  <Text style={styles.exportInfoText}>Material requirements and cost estimate</Text>
                </View>
              </View>
              
              <View style={styles.buttonContainer}>
                {isExporting ? (
                  <View style={styles.exportingContainer}>
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                    <Text style={styles.exportingText}>Exporting...</Text>
                  </View>
                ) : (
                  <Button
                    title={`Export as ${selectedFormat}`}
                    onPress={handleExport}
                    style={styles.exportButton}
                  />
                )}
                
                <Button
                  title="Done"
                  onPress={handleDone}
                  variant="outline"
                  style={styles.doneButton}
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
  projectInfoContainer: {
    marginBottom: theme.spacing.xl,
  },
  projectName: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  projectId: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  formatsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.xl,
  },
  formatOption: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
    marginHorizontal: theme.spacing.xs,
  },
  selectedFormatOption: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  formatText: {
    marginTop: theme.spacing.sm,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.text,
  },
  selectedFormatText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  exportInfoContainer: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.lg,
    marginBottom: theme.spacing.xl,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  exportInfoTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  exportInfoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  exportInfoText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.text,
    marginLeft: theme.spacing.sm,
  },
  buttonContainer: {
    marginTop: theme.spacing.lg,
  },
  exportButton: {
    width: '100%',
    marginBottom: theme.spacing.md,
  },
  doneButton: {
    width: '100%',
  },
  exportingContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.borderRadius.md,
    padding: theme.spacing.md,
    marginBottom: theme.spacing.md,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  exportingText: {
    marginLeft: theme.spacing.sm,
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.primary,
  },
});

export default ExportScreen; 