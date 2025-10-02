import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  Platform,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  useWindowDimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootStackParamList } from '../navigation/types';
import Button from '../components/shared/Button';
import Card from '../components/shared/Card';
import TextInput from '../components/shared/TextInput';
import Modal from '../components/shared/Modal';
import ModalHeader from '../components/shared/ModalHeader';
import { useLogger } from '../utils/Logger';
import theme from '../utils/theme';
import repository from '../utils/ProjectService';
import { useAuth } from '../contexts/AuthContext';
import { useOnboarding } from '../contexts/OnboardingContext';
import { useProject } from '../contexts/ProjectContext';
const logoImage = require('../../assets/icon.png');

// Import Ionicons based on platform
let Ionicons: any;
if (Platform.OS === 'web') {
  // Use web polyfill for icons
  Ionicons = require('../utils/web/vector-icons-polyfill').Ionicons;
} else {
  // Use native vector icons
  Ionicons = require('@expo/vector-icons').Ionicons;
}

type HomeScreenProps = {
  navigation: any; // Simplified for now
};

/**
 * Home Screen for the Tile Cutting Guide Application
 * Main entry point for users to access all app features
 */
const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const logger = useLogger('HomeScreen');
  const { user, logout } = useAuth();
  const { showOnboarding } = useOnboarding();
  const [modalVisible, setModalVisible] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [projectNameError, setProjectNameError] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const { width } = useWindowDimensions();
  const isTabletOrDesktop = width > 768;
  const { projects } = useProject();

  // Log component mounting
  useEffect(() => {
    logger.log('Home Screen mounted');
    logger.log('Current user:', user ? `${user.displayName || 'Unnamed'} (${user.uid})` : 'No user');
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
      const project = await repository.createProject(projectName.trim());
      
      // Close modal
      setModalVisible(false);
      
      // Navigate to measurement screen with project ID
      logger.log(`Created project: ${project.name} (${project.id})`);
      navigation.navigate('Measurements', { projectId: project.id });
      
      // Reset project name for next time
      setProjectName('');
    } catch (error: any) {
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

  // Handle logout
  const handleLogout = async () => {
    try {
      logger.log('Logging out user');
      await logout();
      logger.log('User logged out successfully');
    } catch (error: any) {
      logger.error(`Error logging out: ${error.message}`);
      Alert.alert('Error', 'Failed to log out. Please try again.');
    }
  };

  // Handle showing onboarding
  const handleShowOnboarding = () => {
    logger.log('Showing onboarding screen');
    showOnboarding();
  };

  // Render feature card
  const renderFeatureCard = (
    title: string, 
    description: string, 
    icon: string, 
    buttonTitle: string, 
    onPress: () => void,
    variant: 'primary' | 'secondary' | 'outline' = 'primary'
  ) => (
    <Card style={[styles.card, isTabletOrDesktop && styles.tabletCard]}>
      <View style={styles.cardHeader}>
        <View style={[styles.iconContainer, 
          variant === 'primary' ? styles.primaryIconContainer : 
          variant === 'secondary' ? styles.secondaryIconContainer : 
          styles.outlineIconContainer
        ]}>
          <Ionicons 
            name={icon as any} 
            size={24} 
            color={variant === 'outline' ? theme.colors.primary : 'white'} 
          />
        </View>
        <Text style={styles.cardTitle}>{title}</Text>
      </View>
      <Text style={styles.cardDescription}>
        {description}
      </Text>
      <Button 
        title={buttonTitle} 
        onPress={onPress} 
        style={styles.cardButton}
        variant={variant}
      />
    </Card>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <View style={styles.logoContainer}>
              <Image source={logoImage} style={styles.logoImage} accessibilityLabel="Tile Cutting Guide Logo" />
              <View>
                <Text style={styles.headerTitle}>Tile Cutting Guide</Text>
                <Text style={styles.headerSubtitle}>
                  {user?.isAnonymous 
                    ? 'Welcome, Guest User' 
                    : `Welcome, ${user?.displayName || user?.email || 'User'}`}
                </Text>
              </View>
            </View>
            <View style={styles.headerButtons}>
              <TouchableOpacity 
                style={styles.headerButton} 
                onPress={handleShowOnboarding}
                accessibilityLabel="Show app tutorial"
                accessibilityRole="button"
              >
                <Ionicons name="help-circle-outline" size={24} color={theme.colors.primary} />
                <Text style={styles.headerButtonText}>Tutorial</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.headerButton} 
                onPress={handleLogout}
                accessibilityLabel="Log out"
                accessibilityRole="button"
              >
                <Ionicons name="log-out-outline" size={24} color={theme.colors.primary} />
                <Text style={styles.headerButtonText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        {/* Content */}
        <ScrollView 
          style={styles.scrollContainer} 
          contentContainerStyle={[
            styles.contentContainer,
            isTabletOrDesktop && styles.tabletContentContainer
          ]}
          bounces={false}
        >
          {renderFeatureCard(
            'Start a New Project',
            'Create a new tiling project with room measurements, tile specifications, and get a precise cutting guide.',
            'add-circle-outline',
            'New Project',
            handleNewProject,
            'primary'
          )}

          {renderFeatureCard(
            'Your Projects',
            'View and manage your saved tiling projects.',
            'folder-outline',
            'View Projects',
            handleExistingProjects,
            'secondary'
          )}

          {renderFeatureCard(
            'Export & Share',
            'Export your projects as PDF, CSV, or images to share with clients or contractors.',
            'share-outline',
            'Export',
            () => {
              logger.log('Navigating to Projects list for export');
              navigation.navigate('ProjectsList', { purpose: 'export' });
            },
            'secondary'
          )}

          {renderFeatureCard(
            'Need Help?',
            'Access tutorials and get help on how to use the app effectively.',
            'help-circle-outline',
            'Get Help',
            handleHelp,
            'outline'
          )}

          {renderFeatureCard(
            'Pattern Tutorials',
            'Learn about different tile patterns and their installation techniques.',
            'grid-outline',
            'View Tutorials',
            () => {
              logger.log('Navigating to Pattern Tutorials');
              navigation.navigate('PatternTutorials');
            },
            'secondary'
          )}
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
              autoFocus={true}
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
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoImage: {
    width: 48,
    height: 48,
    marginRight: 12,
    borderRadius: 12,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  headerSubtitle: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 8,
  },
  headerButtonText: {
    color: theme.colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: theme.spacing.lg,
    paddingBottom: theme.spacing.xxl,
  },
  tabletContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    marginBottom: theme.spacing.lg,
    padding: theme.spacing.lg,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    ...Platform.select({
      web: {
        boxShadow: '0px 4px 8px rgba(0, 0, 0, 0.08)',
        transition: 'transform 0.2s, box-shadow 0.2s',
        ':hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0px 8px 16px rgba(0, 0, 0, 0.12)',
        }
      },
      default: {
        elevation: 3,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      }
    })
  },
  tabletCard: {
    width: '48%',
    marginBottom: theme.spacing.lg,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: theme.spacing.md,
  },
  primaryIconContainer: {
    backgroundColor: theme.colors.primary,
  },
  secondaryIconContainer: {
    backgroundColor: theme.colors.secondary,
  },
  outlineIconContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: theme.colors.primary,
  },
  cardTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  cardDescription: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    lineHeight: 22,
  },
  cardButton: {
    alignSelf: 'flex-start',
  },
  modalContent: {
    padding: theme.spacing.lg,
  },
  modalText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
    lineHeight: 22,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: theme.spacing.lg,
    borderTopWidth: 1,
    borderTopColor: theme.colors.border,
  },
  modalButton: {
    minWidth: 100,
  },
  createButton: {
    marginLeft: theme.spacing.md,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    borderRadius: theme.borderRadius.md,
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
});

export default HomeScreen;
