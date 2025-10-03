/**
 * ExportScreen.tsx
 * Screen for exporting project data in different formats.
 */
import React from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { Button, Text, Card } from 'react-native-paper';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/types';
import { ProjectData } from '../types/project';
import { generateCuttingGuide, CuttingGuideData } from '../utils/cuttingGuide/CuttingGuideGenerator';
import { calculateTotalProjectArea } from '../utils/multiRoom/MultiRoomLayoutManager';
import RNFS from 'react-native-fs';

type ExportScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Export'>;
  route: RouteProp<RootStackParamList, 'Export'>;
};

const ExportScreen: React.FC<ExportScreenProps> = ({ route }) => {
  const { projectData } = route.params;

  const exportAsJSON = async () => {
    if (!projectData) return;

    try {
      // Generate cutting guide data for export
      const cuttingGuideData = generateCuttingGuide(projectData);

      const exportData = {
        project: projectData,
        cuttingGuide: cuttingGuideData,
        exportedAt: new Date().toISOString(),
        version: '1.0'
      };

      const filePath = `${RNFS.DocumentDirectoryPath}/${projectData.name.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_export.json`;
      await RNFS.writeFile(filePath, JSON.stringify(exportData, null, 2), 'utf8');

      Alert.alert('Success', `Project exported to ${filePath}`);
    } catch (error) {
      console.error('Error exporting as JSON:', error);
      Alert.alert('Error', 'Failed to export project as JSON');
    }
  };

  const exportAsCSV = async () => {
    if (!projectData) return;

    try {
      const cuttingGuideData = generateCuttingGuide(projectData);

      const csvRows = [
        ['Export Information'],
        ['Project Name', projectData.name],
        ['Project Type', projectData.projectType],
        ['Export Date', new Date().toISOString()],
        [''],
        ['Project Details'],
        ['Room Type', projectData.roomType || 'N/A'],
        ['Total Area', `${calculateTotalProjectArea(projectData)}m²`],
        ['Tile Size', `${projectData.tileConfig?.tileWidth || 'N/A'} x ${projectData.tileConfig?.tileHeight || 'N/A'}`],
        ['Tile Pattern', projectData.tileConfig?.pattern || 'N/A'],
        ['Grout Width', projectData.tileConfig?.groutWidth?.toString() || 'N/A'],
        [''],
        ['Cutting Guide Summary'],
        ['Total Tiles', cuttingGuideData.totalTiles.toString()],
        ['Whole Tiles', cuttingGuideData.wholeTiles.toString()],
        ['Cut Tiles', cuttingGuideData.cutTiles.toString()],
        ['Total Cuts', cuttingGuideData.summary.totalCuts.toString()],
        ['Straight Cuts', cuttingGuideData.summary.straightCuts.toString()],
        ['Diagonal Cuts', cuttingGuideData.summary.diagonalCuts.toString()],
        ['Complex Cuts', cuttingGuideData.summary.complexCuts.toString()],
        [''],
        ['Cut Tiles Details']
      ];

      // Add details for each cut tile
      cuttingGuideData.instructions.forEach((instruction, index) => {
        csvRows.push([
          `Tile ${instruction.tileNumber}`,
          `Position (${instruction.position.row}, ${instruction.position.col})`,
          `Cut Size: ${instruction.cutSize.width}x${instruction.cutSize.height}`,
          `Cut Type: ${instruction.cutType}`,
          `Instructions: ${instruction.instructions.join('; ')}`
        ]);
      });

      // Add multi-room data if available
      if (projectData.projectType === 'multi-room' && projectData.multiRoomData) {
        csvRows.push([''], ['Multi-Room Details']);

        projectData.multiRoomData.additionalRooms?.forEach((room, index) => {
          csvRows.push([
            `Room ${index + 1}`,
            room.name,
            room.roomType,
            `${room.area}m²`,
            `${room.dimensions.width} x ${room.dimensions.length}`
          ]);
        });
      }

      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      const fileName = projectData.name.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      const filePath = `${RNFS.DocumentDirectoryPath}/${fileName}_export.csv`;
      await RNFS.writeFile(filePath, csvContent, 'utf8');

      Alert.alert('Success', `Project exported to ${filePath}`);
    } catch (error) {
      console.error('Error exporting as CSV:', error);
      Alert.alert('Error', 'Failed to export project as CSV');
    }
  };

  const exportCuttingGuidePDF = async () => {
    if (!projectData) return;

    try {
      Alert.alert('Info', 'PDF export functionality will be implemented in a future update');
    } catch (error) {
      console.error('Error with PDF export:', error);
      Alert.alert('Error', 'PDF export is not yet available');
    }
  };

  if (!projectData) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>No project data available for export</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Export Project</Text>
        <Text style={styles.subtitle}>{projectData.name}</Text>
      </View>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>Export Options</Text>
          <Text style={styles.cardDescription}>
            Export your project data including cutting guide information in various formats.
          </Text>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.optionTitle}>JSON Export</Text>
          <Text style={styles.optionDescription}>
            Complete project data with cutting guide details in JSON format.
          </Text>
          <Button mode="contained" onPress={exportAsJSON} style={styles.button}>
            Export as JSON
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.optionTitle}>CSV Export</Text>
          <Text style={styles.optionDescription}>
            Project summary and detailed cutting instructions in CSV format.
          </Text>
          <Button mode="contained" onPress={exportAsCSV} style={styles.button}>
            Export as CSV
          </Button>
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.optionTitle}>PDF Export (Coming Soon)</Text>
          <Text style={styles.optionDescription}>
            Visual cutting guide with diagrams and instructions in PDF format.
          </Text>
          <Button mode="outlined" onPress={exportCuttingGuidePDF} style={styles.button}>
            Export as PDF
          </Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f5f5f5',
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  card: {
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  button: {
    marginTop: 8,
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
  },
});

export default ExportScreen; 