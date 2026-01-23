/**
 * ShareProjectsScreen.tsx
 *
 * Screen for managing project sharing and collaboration.
 * Allows users to share projects with others, view shared projects, and manage access permissions.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  RefreshControl,
  Platform,
} from 'react-native';
import * as Sharing from 'expo-sharing';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Card, FAB, Searchbar, Chip, Divider, ActivityIndicator } from 'react-native-paper';
import { RootStackParamList } from '../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { useLogger } from '../utils/Logger';
import theme from '../utils/theme';
import { useAuth } from '../contexts/AuthContext';
import { getProjects } from '../utils/storage/ProjectStorage';
import { ProjectData } from '../types/project';
import { shareExportedFile } from '../utils/export/ExportUtils';

type ShareProjectsScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'ShareProjects'>;
  route: RouteProp<RootStackParamList, 'ShareProjects'>;
};

interface SharedProject extends ProjectData {
  sharedBy?: string;
  sharedAt?: Date;
  accessLevel: 'view' | 'edit';
}

const ShareProjectsScreen: React.FC<ShareProjectsScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('ShareProjectsScreen');
  const { user } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [myProjects, setMyProjects] = useState<ProjectData[]>([]);
  const [sharedProjects, setSharedProjects] = useState<SharedProject[]>([]);
  const [selectedTab, setSelectedTab] = useState<'myProjects' | 'shared'>('myProjects');
  const [searchQuery, setSearchQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    logger.log('ShareProjects Screen mounted');
    loadProjects();

    return () => {
      logger.log('ShareProjects Screen unmounted');
    };
  }, []);

  const loadProjects = async () => {
    try {
      setIsLoading(true);

      const projects = await getProjects();
      setMyProjects(projects);

      const shared: SharedProject[] = [];

      for (const project of projects) {
        if (project.sharedWith && project.sharedWith.length > 0) {
          for (const userId of project.sharedWith) {
            shared.push({
              ...project,
              sharedBy: project.userId,
              sharedAt: project.updatedAt,
              accessLevel: project.sharedAccessLevel || 'view',
            });
          }
        }
      }

      setSharedProjects(shared);
    } catch (error) {
      logger.error('Failed to load projects', error);
      Alert.alert('Error', 'Failed to load projects. Please try again.');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProjects();
  };

  const handleShareProject = async (project: ProjectData) => {
    try {
      Alert.alert(
        `Share "${project.name}"`,
        'Choose how you want to share this project:',
        [
          {
            text: 'Share Link',
            onPress: () => {
              shareProjectLink(project);
            }
          },
          {
            text: 'Export & Share PDF',
            onPress: () => {
              shareProjectPDF(project);
            }
          },
          {
            text: 'Collaborate',
            onPress: () => {
              navigation.navigate('ShareProjectDetail', { projectId: project.id });
            }
          },
          { text: 'Cancel', style: 'cancel' }
        ]
      );
    } catch (error) {
      logger.error('Failed to share project', error);
      Alert.alert('Error', 'Failed to share project. Please try again.');
    }
  };

  const shareProjectLink = async (project: ProjectData) => {
    try {
      const shareUrl = `https://carrelage-assistant.com/project/${project.id}`;
      const message = `Check out my tile cutting project: ${project.name}\n\n${shareUrl}`;

      if (Platform.OS !== 'web') {
        await Sharing.shareAsync({
          message,
          title: `Share ${project.name}`,
          dialogTitle: 'Share Project',
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `Share ${project.name}`,
          text: message,
          url: shareUrl,
        });
      } else {
        await navigator.clipboard.writeText(`${message}\n\n${shareUrl}`);
        Alert.alert('Copied!', 'Project link copied to clipboard.');
      }
    } catch (error) {
      logger.error('Failed to share project link', error);
      Alert.alert('Error', 'Failed to share project link. Please try again.');
    }
  };

  const shareProjectPDF = async (project: ProjectData) => {
    try {
      await shareExportedFile(project.exportPath || '');

      Alert.alert('Success', 'PDF shared successfully!');
    } catch (error) {
      logger.error('Failed to share project PDF', error);
      Alert.alert('Error', 'Failed to share PDF. Please try again.');
    }
  };

  const renderProject = ({ item }: { item: SharedProject }) => (
    <Card style={styles.projectCard}>
      <Card.Content style={styles.cardContent}>
        <View style={styles.projectHeader}>
          <Text style={styles.projectName}>{item.name}</Text>
          <Chip
            icon="account-group"
            mode="outlined"
            compact
          >
            {selectedTab === 'myProjects' ? 'Shared' : 'Shared with me'}
          </Chip>
        </View>

        <View style={styles.projectInfo}>
          {item.sharedBy && (
            <Text style={styles.infoText}>Shared by: {item.sharedBy}</Text>
          )}
          {item.sharedAt && (
            <Text style={styles.infoText}>
              {new Date(item.sharedAt).toLocaleDateString()}
            </Text>
          )}
          <Text style={styles.infoText}>
            Access: {item.accessLevel === 'edit' ? 'Can edit' : 'View only'}
          </Text>
        </View>

        <View style={styles.actionsRow}>
          {selectedTab === 'myProjects' && (
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => handleShareProject(item)}
              accessibilityLabel={`Share ${item.name}`}
              accessibilityRole="button"
            >
              <Ionicons name="share-social" size={24} color={theme.colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
            accessibilityLabel={`View ${item.name} details`}
            accessibilityRole="button"
          >
            <Ionicons name="open-outline" size={24} color={theme.colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </Card.Content>
    </Card>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      <Ionicons name="folder-open-outline" size={64} color={theme.colors.textSecondary} />
      <Text style={styles.emptyText}>
        {selectedTab === 'myProjects' ? 'No projects shared' : 'No shared projects yet'}
      </Text>
      <Text style={styles.emptySubtext}>
        {selectedTab === 'myProjects'
          ? 'Share your projects to collaborate with others'
          : 'Projects shared with you will appear here'}
      </Text>
    </View>
  );

  const filteredProjects = selectedTab === 'myProjects'
    ? myProjects.filter(p => {
        const query = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(query) ||
               p.roomType?.toLowerCase().includes(query);
      })
    : sharedProjects.filter(p => {
        const query = searchQuery.toLowerCase();
        return p.name.toLowerCase().includes(query) ||
               p.sharedBy?.toLowerCase().includes(query);
      });

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Collaboration</Text>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            accessibilityLabel="Go back"
            accessibilityRole="button"
          >
            <Ionicons name="close" size={24} color={theme.colors.text} />
          </TouchableOpacity>
        </View>

        <Searchbar
          placeholder="Search projects"
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchBar}
        />

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'myProjects' && styles.activeTab]}
            onPress={() => setSelectedTab('myProjects')}
            accessibilityLabel="View my shared projects"
            accessibilityRole="tab"
            accessibilityState={selectedTab === 'myProjects' ? 'selected' : undefined}
          >
            <Text style={[styles.tabText, selectedTab === 'myProjects' && styles.activeTabText]}>
              My Shares
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'shared' && styles.activeTab]}
            onPress={() => setSelectedTab('shared')}
            accessibilityLabel="View shared projects"
            accessibilityRole="tab"
            accessibilityState={selectedTab === 'shared' ? 'selected' : undefined}
          >
            <Text style={[styles.tabText, selectedTab === 'shared' && styles.activeTabText]}>
              Shared with Me
            </Text>
          </TouchableOpacity>
        </View>

        <Divider style={styles.divider} />

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={theme.colors.primary} />
            <Text style={styles.loadingText}>Loading projects...</Text>
          </View>
        ) : filteredProjects.length === 0 ? (
          renderEmptyState()
        ) : (
          <FlatList
            data={filteredProjects}
            renderItem={renderProject}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={theme.colors.primary}
              />
            }
          />
        )}

        <FAB
          style={styles.fab}
          icon="plus"
          label="New Project"
          onPress={() => navigation.navigate('Home')}
          accessibilityLabel="Create new project"
          accessibilityRole="button"
        />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: theme.colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  searchBar: {
    marginHorizontal: theme.spacing.md,
    marginVertical: theme.spacing.sm,
    elevation: 0,
    backgroundColor: theme.colors.surface,
  },
  tabs: {
    flexDirection: 'row',
    padding: theme.spacing.md,
    backgroundColor: theme.colors.surface,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTab: {
    borderBottomColor: theme.colors.primary,
  },
  tabText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    fontWeight: '500',
  },
  activeTabText: {
    color: theme.colors.primary,
    fontWeight: 'bold',
  },
  divider: {
    height: 1,
    backgroundColor: theme.colors.border,
  },
  listContent: {
    padding: theme.spacing.md,
    flexGrow: 1,
  },
  projectCard: {
    marginBottom: theme.spacing.md,
  },
  cardContent: {
    padding: theme.spacing.md,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.sm,
  },
  projectName: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    flex: 1,
  },
  projectInfo: {
    marginBottom: theme.spacing.sm,
  },
  infoText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  iconButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl * 3,
  },
  emptyText: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginTop: theme.spacing.lg,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: theme.spacing.xxl * 3,
  },
  loadingText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.md,
  },
  fab: {
    position: 'absolute',
    right: theme.spacing.lg,
    bottom: theme.spacing.lg,
  },
});

export default ShareProjectsScreen;
