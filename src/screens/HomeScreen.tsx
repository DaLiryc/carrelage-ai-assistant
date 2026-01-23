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
import { colors, spacing, typography, borderRadius, elevation, animation, shadows } from '../utils/theme';
import repository from '../utils/ProjectService';
import { useAuth } from '../contexts/AuthContext';
import { useOnboarding } from '../contexts/OnboardingContext';
import { useProject } from '../contexts/ProjectContext';
import Animated, { FadeInUp } from 'react-native-reanimated';

const logoImage = require('../../assets/icon.png');

let Ionicons: any;
if (Platform.OS === 'web') {
  Ionicons = require('../utils/web/vector-icons-polyfill').Ionicons;
} else {
  Ionicons = require('@expo/vector-icons').Ionicons;
}

type HomeScreenProps = {
  navigation: any;
};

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

  useEffect(() => {
    logger.log('Home Screen mounted');
    logger.log('Current user:', user ? `${user.displayName || 'Unnamed'} (${user.uid})` : 'No user');
    return () => {
      logger.log('Home Screen unmounted');
    };
  }, []);

  const handleCreateProject = async () => {
    if (!projectName.trim()) {
      setProjectNameError('Project name is required');
      return;
    }

    setProjectNameError('');
    
    try {
      setIsCreating(true);
      
      const project = await repository.createProject(projectName.trim());
      
      setModalVisible(false);
      
      logger.log(`Created project: ${project.name} (${project.id})`);
      navigation.navigate('Measurements', { projectId: project.id });
      
      setProjectName('');
    } catch (error: any) {
      logger.error(`Error creating project: ${error.message}`);
      Alert.alert('Error', 'Failed to create project. Please try again.');
    } finally {
      setIsCreating(false);
    }
  };

  const handleNewProject = () => {
    logger.debug('Opening new project modal');
    setModalVisible(true);
    setProjectName('');
    setProjectNameError('');
  };

  const handleExistingProjects = () => {
    logger.log('Navigating to Projects list');
    navigation.navigate('ProjectsList');
  };

  const handleHelp = () => {
    logger.log('Navigating to Help screen');
    navigation.navigate('Help');
  };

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

  const handleShowOnboarding = () => {
    logger.log('Showing onboarding screen');
    showOnboarding();
  };

  const renderFeatureCard = (
    title: string, 
    description: string, 
    icon: string, 
    buttonTitle: string, 
    onPress: () => void,
    variant: 'primary' | 'secondary' | 'outline' = 'primary',
    index: number
  ) => (
    <Animated.View entering={FadeInUp.delay(index * 100).duration(500)} style={[styles.cardWrapper, isTabletOrDesktop && styles.tabletCard]}>
      <Card style={styles.card}>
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
    </Animated.View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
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
            'primary',
            0
          )}

          {renderFeatureCard(
            'Your Projects',
            'View and manage your saved tiling projects.',
            'folder-outline',
            'View Projects',
            handleExistingProjects,
            'secondary',
            1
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
            'secondary',
            2
          )}

          {renderFeatureCard(
            'Collaboration',
            'Share projects with collaborators, manage permissions, and work together in real-time.',
            'people-outline',
            'Collaborate',
            () => {
              logger.log('Navigating to Share Projects');
              navigation.navigate('ShareProjects');
            },
            'secondary',
            3
          )}

          {renderFeatureCard(
            'Need Help?',
            'Access tutorials and get help on how to use the app effectively.',
            'help-circle-outline',
            'Get Help',
            handleHelp,
            'outline',
            4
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
            'secondary',
            5
          )}
        </ScrollView>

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
    backgroundColor: colors.surface.background,
  },
  header: {
    width: '100%',
    padding: spacing.lg,
    backgroundColor: colors.surface.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border.default,
    ...Platform.select({
      web: {
        boxShadow: `0px 2px 4px ${shadows.sm.shadowColor}`,
      },
      default: {
        elevation: elevation.sm,
        ...shadows.sm,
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
    marginRight: spacing.md,
    borderRadius: borderRadius.md,
    resizeMode: 'contain',
  },
  headerTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  headerSubtitle: {
    fontSize: typography.fontSize.sm,
    color: colors.text.secondary,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  headerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    padding: spacing.sm,
  },
  headerButtonText: {
    color: colors.primary.DEFAULT,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.medium,
  },
  scrollContainer: {
    flex: 1,
  },
  contentContainer: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  tabletContentContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  cardWrapper: {
    marginBottom: spacing.lg,
    width: '100%',
  },
  card: {
    padding: spacing.lg,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface.card,
    ...Platform.select({
      web: {
        boxShadow: `0px 4px 8px ${shadows.md.shadowColor}`,
        transition: `transform ${animation.duration.normal}ms, box-shadow ${animation.duration.normal}ms`,
      },
      default: {
        elevation: elevation.md,
        ...shadows.md,
      }
    })
  },
  tabletCard: {
    width: '48%',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.md,
  },
  primaryIconContainer: {
    backgroundColor: colors.primary.DEFAULT,
  },
  secondaryIconContainer: {
    backgroundColor: colors.secondary.DEFAULT,
  },
  outlineIconContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: colors.primary.DEFAULT,
  },
  cardTitle: {
    fontSize: typography.fontSize.lg,
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
  },
  cardDescription: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    lineHeight: typography.lineHeight.normal,
  },
  cardButton: {
    alignSelf: 'flex-start',
  },
  modalContent: {
    padding: spacing.lg,
  },
  modalText: {
    fontSize: typography.fontSize.md,
    color: colors.text.secondary,
    marginBottom: spacing.lg,
    lineHeight: typography.lineHeight.normal,
  },
  modalFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: spacing.lg,
    borderTopWidth: 1,
    borderTopColor: colors.border.default,
  },
  modalButton: {
    minWidth: 100,
  },
  createButton: {
    marginLeft: spacing.md,
  },
  loadingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    height: 40,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface.card,
    borderWidth: 1,
    borderColor: colors.border.default,
  },
});

export default HomeScreen;
