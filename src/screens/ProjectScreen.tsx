/**
 * ProjectScreen.tsx
 * Screen for viewing and editing project details.
 */
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { useProject } from '../contexts/ProjectContext';

const ProjectScreen: React.FC = () => {
  const { currentProject } = useProject();

  if (!currentProject) {
    return (
      <View style={styles.container}>
        <Text>No project selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{currentProject.name}</Text>
      <Text>Room Type: {currentProject.roomType}</Text>
      <Text>Dimensions: {currentProject.dimensions.width}m x {currentProject.dimensions.length}m</Text>
      <Button mode="contained" onPress={() => {}}>
        Edit Project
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
});

export default ProjectScreen; 