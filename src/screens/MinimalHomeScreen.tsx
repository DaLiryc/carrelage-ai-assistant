import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Alert,
  Platform
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import TextInput from '../components/shared/TextInput';
import Modal from '../components/shared/Modal';
import ModalHeader from '../components/shared/ModalHeader';
import { useLogger } from '../utils/Logger';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Home'>;
};

/**
 * Home Screen for the Carrelage Tilet ool Application
 */
const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const logger = useLogger('HomeScreen');
  const [modalVisible, setModalVisible] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectNameError, setProjectNameError] = useState('');

  // Log component mounting
  useEffect(() => {
    logger.log('Home Screen mounted');
    return () => {
      logger.log('Home Screen unmounted');
    };
  }, []);

  // Handle creating a new project
  const handleCreateProject = () => {
    if (!projectName.trim()) {
      setProjectNameError('Project name is required');
      return;
    }

    // Reset error if validation passes
    setProjectNameError('');
    
    // Close modal
    setModalVisible(false);
    
    // Navigate to measurement screen with project name
    logger.log(`Navigating to Measurements with project: ${projectName}`);
    navigation.navigate('Measurements', { projectName });
    
    // Reset project name for next time
    setProjectName('');
  };

  // Handle opening the modal for new project
  const handleNewProject = () => {
    setModalVisible(true);
    setProjectName('');
    setProjectNameError('');
  };

  // Handle navigating to existing projects
  const handleExistingProjects = () => {
    logger.log('Navigating to Projects list');
    navigation.navigate('Projects');
  };

  // Handle showing help information
  const handleHelp = () => {
    logger.log('Showing help information');
    if (Platform.OS === 'web') {
      Alert.alert('Help', 'This would show the help documentation for the app.');
    } else {
      navigation.navigate('Help');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Carrelage Tile Assistant</Text>
        <Text style={styles.headerSubtitle}>Plan your tile layout with precision</Text>
      </View>

      {/* Content */}
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.contentContainer}>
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
          />
          <Button
            title="Create"
            onPress={handleCreateProject}
            style={[styles.modalButton, styles.createButton]}
          />
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5'
  },
  header: {
    padding: 20,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
    alignItems: 'center'
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333333',
    marginBottom: 5
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#666666'
  },
  scrollContainer: {
    flex: 1
  },
  contentContainer: {
    padding: 20
  },
  card: {
    marginBottom: 20
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333333'
  },
  cardDescription: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 15
  },
  cardButton: {
    alignSelf: 'flex-start'
  },
  modalContent: {
    padding: 20
  },
  modalText: {
    fontSize: 16,
    color: '#666666',
    marginBottom: 20
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: '#eeeeee'
  },
  modalButton: {
    marginLeft: 10,
    minWidth: 100
  },
  createButton: {
    minWidth: 100
  }
});

export default HomeScreen; 