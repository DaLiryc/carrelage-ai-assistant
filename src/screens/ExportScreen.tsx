/**
 * ExportScreen.tsx
 * Screen for exporting project data in different formats.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useProject } from '../contexts/ProjectContext';
import RNFS from 'react-native-fs';

const ExportScreen: React.FC = () => {
  const { currentProject } = useProject();

  const exportAsJSON = async () => {
    if (!currentProject) return;

    try {
      const filePath = `${RNFS.DocumentDirectoryPath}/${currentProject.name}.json`;
      await RNFS.writeFile(filePath, JSON.stringify(currentProject, null, 2), 'utf8');
    } catch (error) {
      console.error('Error exporting as JSON:', error);
    }
  };

  const exportAsCSV = async () => {
    if (!currentProject) return;

    try {
      const csvContent = [
        ['Project Name', currentProject.name],
        ['Room Type', currentProject.roomType],
        ['Dimensions', `${currentProject.dimensions.width}m x ${currentProject.dimensions.length}m`],
        ['Total Tiles', currentProject.layoutResults.totalTiles.toString()],
        ['Whole Tiles', currentProject.layoutResults.wholeTiles.toString()],
        ['Cut Tiles', currentProject.layoutResults.cutTiles.toString()],
        ['Wastage', `${currentProject.layoutResults.wastagePercentage}%`],
      ].map(row => row.join(',')).join('\n');

      const filePath = `${RNFS.DocumentDirectoryPath}/${currentProject.name}.csv`;
      await RNFS.writeFile(filePath, csvContent, 'utf8');
    } catch (error) {
      console.error('Error exporting as CSV:', error);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Export Options</Text>
      <Button mode="contained" onPress={exportAsJSON} style={styles.button}>
        Export as JSON
      </Button>
      <Button mode="contained" onPress={exportAsCSV} style={styles.button}>
        Export as CSV
      </Button>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    marginBottom: 16,
  },
  button: {
    marginTop: 8,
  },
});

export default ExportScreen; 