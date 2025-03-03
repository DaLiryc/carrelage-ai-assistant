import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  Platform,
  ViewStyle,
  TextStyle,
  ActivityIndicator
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import TextInput from '../components/shared/TextInput';
import Modal from '../components/shared/Modal';
import ModalHeader from '../components/shared/ModalHeader';
import { useLogger } from '../utils/Logger';
import theme from '../utils/theme';
import { createProject } from '../utils/ProjectService';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

/**
 * Home Screen for the Carrelage Tile Assistant Application
 * Main entry point for users to access all app features
 */
const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const logger = useLogger('HomeScreen');
  const [modalVisible, setModalVisible] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectNameError, setProjectNameError] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Log component mounting
  useEffect(() => {
    logger.log('Home Screen mounted');
    return () => {
      logger.log('Home Screen unmounted');
    };
  }, []);

  // Handle creating a new project
  const handleCreateProject = async () => {
    if (!projectName.trim()) {
      setProjectNameError('Project name is required');
      return;
    }

    // Reset error if validation passes
    setProjectNameError('');
    
    try {
      // Show loading indicator
      setIsCreating(true);
      
      // Create a new project
      const project = await createProject(projectName.trim());
      
      // Close modal
      setModalVisible(false);
      
      // Navigate to measurement screen with project ID
      logger.log(`Created project: ${project.name} (${project.id})`);
      navigation.navigate('Measurement', { projectId: project.id });
      
      // Reset project name for next time
      setProjectName('');
    } catch (error) {
      logger.error(`Error creating project: ${error.message}`);
      Alert.alert('Error', 'Failed to create project. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  // Handle opening the modal for new project
  const handleNewProject = () => {
    logger.debug('Opening new project modal');
    setModalVisible(true);
    setProjectName('');
    setProjectNameError('');
  };

  // Handle navigating to existing projects
  const handleExistingProjects = () => {
    logger.log('Navigating to Projects list');
    navigation.navigate('ProjectsList');
  };

  // Handle showing help information
  const handleHelp = () => {
    logger.log('Navigating to Help screen');
    navigation.navigate('Help');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <StatusBar barStyle="dark-content" />
        
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Carrelage Tile Assistant</Text>
          <Text style={styles.headerSubtitle}>Plan your tile layout with precision</Text>
        </View>

        {/* Content */}
        <ScrollView 
          style={styles.scrollContainer} 
          contentContainerStyle={styles.contentContainer}
          bounces={false}
        >
          {/* New Project Card */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Start a New Project</Text>
            <Text style={styles.cardDescription}>
              Create a new tiling project with room measurements, tile specifications, and get a precise cutting guide.
            </Text>
            <Button 
              title="New Project" 
              onPress={handleNewProject} 
              style={styles.cardButton}
            />
          </Card>

          {/* Existing Projects Card */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Your Projects</Text>
            <Text style={styles.cardDescription}>
              View and manage your saved tiling projects.
            </Text>
            <Button 
              title="View Projects" 
              onPress={handleExistingProjects} 
              style={styles.cardButton}
              variant="secondary"
            />
          </Card>

          {/* Help Card */}
          <Card style={styles.card}>
            <Text style={styles.cardTitle}>Need Help?</Text>
            <Text style={styles.cardDescription}>
              Access tutorials and get help on how to use the app effectively.
            </Text>
            <Button 
              title="Get Help" 
              onPress={handleHelp}
              style={styles.cardButton}
              variant="outline"
            />
          </Card>
        </ScrollView>

        {/* New Project Modal */}
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
        >
          <ModalHeader 
            title="Create New Project" 
            onClose={() => setModalVisible(false)}
          />
          
          <View style={styles.modalContent}>
            <Text style={styles.modalText}>
              Give your project a descriptive name. This will help you identify it later.
            </Text>
            
            <TextInput
              label="Project Name"
              value={projectName}
              onChangeText={setProjectName}
              placeholder="e.g. Kitchen Renovation"
              error={projectNameError}
            />
          </View>
          
          <View style={styles.modalFooter}>
            <Button
              title="Cancel"
              onPress={() => setModalVisible(false)}
              variant="outline"
              style={styles.modalButton}
              disabled={isCreating}
            />
            {isCreating ? (
              <View style={[styles.modalButton, styles.createButton, styles.loadingContainer]}>
                <ActivityIndicator size="small" color={theme.colors.primary} />
              </View>
            ) : (
              <Button
                title="Create"
                onPress={handleCreateProject}
                style={[styles.modalButton, styles.createButton]}
              />
            )}
          </View>
        </Modal>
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
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: theme.colors.primary,
    marginBottom: theme.spacing.xs
  },
  headerSubtitle: {
    fontSize: 16,
    color: theme.colors.text
  },
  scrollContainer: {
    flex: 1,
    width: '100%'
  },
  contentContainer: {
    padding: theme.spacing.lg
  },
  card: {
    marginBottom: theme.spacing.lg
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: theme.spacing.sm,
    color: theme.colors.primary
  },
  cardDescription: {
    fontSize: 14,
    color: theme.colors.text,
    marginBottom: theme.spacing.md
  },
  cardButton: {
    alignSelf: 'flex-start'
  },
  modalContent: {
    padding: theme.spacing.lg
  },
  modalText: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.lg
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: theme.spacing.md,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border
  },
  modalButton: {
    marginLeft: theme.spacing.sm,
    minWidth: 100
  },
  createButton: {
    minWidth: 100
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent'
  }
});

export default HomeScreen;
