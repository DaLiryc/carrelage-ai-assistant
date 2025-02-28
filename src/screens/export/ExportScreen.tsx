import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Alert,
  ActivityIndicator,
  Share,
  Platform
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { getProject, ProjectData } from '../../utils/storage/StorageUtils';
import { calculateOptimalLayout, LayoutResult } from '../../utils/calculations/LayoutOptimizer';
import { 
  calculateMaterialEstimate, 
  MaterialEstimate, 
  getDefaultMaterialPrices
} from '../../utils/calculations/MaterialCalculator';
import { Button, TextInput } from 'react-native-paper';
import theme from '../../utils/theme';

type RootStackParamList = {
  Home: undefined;
  Preview: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
};

type ExportScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Export'>;
  route: RouteProp<RootStackParamList, 'Export'>;
};

type ExportOption = {
  id: string;
  title: string;
  description: string;
  icon: string;
};

const ExportScreen: React.FC<ExportScreenProps> = ({ navigation, route }) => {
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [layoutResult, setLayoutResult] = useState<LayoutResult | null>(null);
  const [materialEstimate, setMaterialEstimate] = useState<MaterialEstimate | null>(null);
  const [exporting, setExporting] = useState(false);
  
  const exportOptions: ExportOption[] = [
    {
      id: 'pdf',
      title: 'PDF Export',
      description: 'Export layout, cutting guide, and material list as a PDF document',
      icon: '📄'
    },
    {
      id: 'image',
      title: 'Image Export',
      description: 'Export layout and cutting guide as image files',
      icon: '🖼️'
    },
    {
      id: 'share',
      title: 'Share Project',
      description: 'Share project details via messaging apps or email',
      icon: '📱'
    },
    {
      id: 'print',
      title: 'Print',
      description: 'Send to a printer or save as PDF',
      icon: '🖨️'
    }
  ];
  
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
          const estimate = calculateMaterialEstimate(loadedProject, layout, getDefaultMaterialPrices());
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
  
  const handleExport = async (optionId: string) => {
    if (!project || !layoutResult || !materialEstimate) {
      Alert.alert('Error', 'Project data is not fully loaded');
      return;
    }
    
    setExporting(true);
    
    try {
      switch (optionId) {
        case 'pdf':
          await exportToPdf();
          break;
        case 'image':
          await exportToImage();
          break;
        case 'share':
          await shareProject();
          break;
        case 'print':
          await printProject();
          break;
        default:
          Alert.alert('Error', 'Unknown export option');
      }
    } catch (error) {
      Alert.alert('Export Failed', error instanceof Error ? error.message : String(error));
    } finally {
      setExporting(false);
    }
  };
  
  const exportToPdf = async () => {
    // In a real implementation, this would use a PDF generation library
    // For now, we'll simulate the export with a delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    Alert.alert(
      'PDF Export Successful', 
      'Your project has been exported as a PDF file.',
      [
        { text: 'OK' }
      ]
    );
  };
  
  const exportToImage = async () => {
    // In a real implementation, this would capture views as images
    // For now, we'll simulate the export with a delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    Alert.alert(
      'Image Export Successful', 
      'Your layout and cutting guide have been exported as image files.',
      [
        { text: 'OK' }
      ]
    );
  };
  
  const shareProject = async () => {
    if (!project) return;
    
    try {
      // Create a shareable summary of the project
      const projectSummary = `
Tile Cutting Guide - Project: ${project.name}

Room Type: ${project.roomType}
Dimensions: ${'width' in project.dimensions ? `${project.dimensions.width} x ${project.dimensions.length} ${project.unit}` : `${('area' in project.dimensions) ? project.dimensions.area : 'N/A'} square ${project.unit}`}

Tile Configuration:
- Size: ${project.tileConfig?.width} x ${project.tileConfig?.length} ${project.unit}
- Pattern: ${project.tileConfig?.pattern}
- Grout Width: ${project.tileConfig?.groutWidth} ${project.unit}

Material Estimate:
- Total Tiles: ${materialEstimate?.tiles.totalCount}
- Grout: ${materialEstimate?.grout.weightKg.toFixed(2)} kg
- Adhesive: ${materialEstimate?.adhesive.weightKg.toFixed(2)} kg
- Spacers: ${materialEstimate?.spacers.count}

Total Estimated Cost: $${materialEstimate?.totalCost.toFixed(2)}

Generated by Tile Cutting Guide App
      `;
      
      const result = await Share.share({
        message: projectSummary,
        title: `Tile Cutting Guide - ${project.name}`
      });
      
      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // shared with activity type of result.activityType
          console.log(`Shared with ${result.activityType}`);
        } else {
          // shared
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : String(error));
    }
  };
  
  const printProject = async () => {
    // In a real implementation, this would use a printing library
    // For now, we'll simulate the print with a delay
    await new Promise(resolve => setTimeout(resolve, 1500));
    Alert.alert(
      'Print Prepared', 
      Platform.OS === 'ios' || Platform.OS === 'android' 
        ? 'Your project has been sent to the printer dialog.'
        : 'Your project has been prepared for printing.',
      [
        { text: 'OK' }
      ]
    );
  };
  
  const renderExportOption = (option: ExportOption) => {
    return (
      <TouchableOpacity
        key={option.id}
        style={styles.exportOption}
        onPress={() => handleExport(option.id)}
        disabled={exporting}
      >
        <View style={styles.exportOptionIcon}>
          <Text style={styles.exportOptionIconText}>{option.icon}</Text>
        </View>
        <View style={styles.exportOptionContent}>
          <Text style={styles.exportOptionTitle}>{option.title}</Text>
          <Text style={styles.exportOptionDescription}>{option.description}</Text>
        </View>
      </TouchableOpacity>
    );
  };
  
  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Loading project data...</Text>
      </View>
    );
  }
  
  if (exporting) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Preparing export...</Text>
      </View>
    );
  }
  
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Export Project</Text>
        {project && (
          <Text style={styles.subtitle}>{project.name}</Text>
        )}
      </View>
      
      <View style={styles.infoContainer}>
        <Text style={styles.infoText}>
          Choose an export option below to share or save your project details, layout, cutting guide, and material estimates.
        </Text>
      </View>
      
      <View style={styles.exportOptionsContainer}>
        {exportOptions.map(option => renderExportOption(option))}
      </View>
      
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.buttonText}>Back</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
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
  infoContainer: {
    backgroundColor: theme.colors.surface,
    margin: 16,
    padding: 16,
    borderRadius: theme.roundness,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  infoText: {
    fontSize: 16,
    color: theme.colors.text,
    lineHeight: 22,
  },
  exportOptionsContainer: {
    margin: 16,
  },
  exportOption: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  exportOptionIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  exportOptionIconText: {
    fontSize: 24,
  },
  exportOptionContent: {
    flex: 1,
    justifyContent: 'center',
  },
  exportOptionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  exportOptionDescription: {
    fontSize: 14,
    color: '#666',
  },
  buttonContainer: {
    margin: 16,
  },
  button: {
    padding: 12,
    borderRadius: 4,
    backgroundColor: '#f0f0f0',
    alignItems: 'center',
  },
  buttonText: {
    fontWeight: 'bold',
    color: '#333',
  },
});

export default ExportScreen; 