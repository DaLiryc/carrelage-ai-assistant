/**
 * ShareProjectDetailScreen.tsx
 *
 * Screen for managing sharing permissions and collaborators for a specific project.
 * Allows users to add/remove collaborators, set access levels, and manage project visibility.
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Switch,
  Platform,
} from 'react-native';
import * as Sharing from 'expo-sharing';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Card, List, Divider, Chip, Avatar, Button, ActivityIndicator } from 'react-native-paper';
import { RootStackParamList } from '../navigation/types';
import { Ionicons } from '@expo/vector-icons';
import { useLogger } from '../utils/Logger';
import theme from '../utils/theme';
import { useAuth } from '../contexts/AuthContext';
import { getProjectById } from '../utils/storage/ProjectStorage';
import { ProjectData } from '../types/project';

type ShareProjectDetailScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'ShareProjectDetail'>;
  route: RouteProp<RootStackParamList, 'ShareProjectDetail'>;
};

interface Collaborator {
  id: string;
  name: string;
  email: string;
  accessLevel: 'view' | 'edit' | 'admin';
  avatar?: string;
}

const ShareProjectDetailScreen: React.FC<ShareProjectDetailScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('ShareProjectDetailScreen');
  const { user } = useAuth();
  const { projectId } = route.params;

  const [isLoading, setIsLoading] = useState(true);
  const [project, setProject] = useState<ProjectData | null>(null);
  const [collaborators, setCollaborators] = useState<Collaborator[]>([]);
  const [newCollaboratorEmail, setNewCollaboratorEmail] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [shareLink, setShareLink] = useState('');

  useEffect(() => {
    logger.log('ShareProjectDetail Screen mounted', { projectId });
    loadProject();

    return () => {
      logger.log('ShareProjectDetail Screen unmounted');
    };
  }, [projectId]);

  const loadProject = async () => {
    try {
      setIsLoading(true);
      const projectData = await getProjectById(projectId);
      setProject(projectData);

      const shareUrl = `https://carrelage-assistant.com/project/${projectId}`;
      setShareLink(shareUrl);

      if (projectData.sharedWith && projectData.sharedWith.length > 0) {
        const collaboratorList: Collaborator[] = projectData.sharedWith.map(userId => ({
          id: userId,
          name: `User ${userId.substring(0, 6)}`,
          email: `user${userId.substring(0, 4)}@example.com`,
          accessLevel: 'view',
        }));
        setCollaborators(collaboratorList);
      }
    } catch (error) {
      logger.error('Failed to load project', error);
      Alert.alert('Error', 'Failed to load project. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCollaborator = async () => {
    if (!newCollaboratorEmail.trim()) {
      Alert.alert('Error', 'Please enter an email address');
      return;
    }

    try {
      const newCollaborator: Collaborator = {
        id: `collab_${Date.now()}`,
        name: newCollaboratorEmail.split('@')[0] || newCollaboratorEmail,
        email: newCollaboratorEmail.trim(),
        accessLevel: 'view',
      };

      setCollaborators([...collaborators, newCollaborator]);
      setNewCollaboratorEmail('');
      Alert.alert(
        'Collaborator Added',
        `${newCollaborator.name} has been added to the project.`,
      );
    } catch (error) {
      logger.error('Failed to add collaborator', error);
      Alert.alert('Error', 'Failed to add collaborator. Please try again.');
    }
  };

  const handleRemoveCollaborator = (collaborator: Collaborator) => {
    Alert.alert(
      'Remove Collaborator',
      `Remove ${collaborator.name} from this project?`,
      [
        {
          text: 'Remove',
          onPress: () => {
            setCollaborators(collaborators.filter(c => c.id !== collaborator.id));
          }
        },
        {
          text: 'Cancel',
          style: 'cancel',
        }
      ]
    );
  };

  const handleToggleAccessLevel = (collaborator: Collaborator) => {
    const newLevel: 'view' | 'edit' | 'admin' =
      collaborator.accessLevel === 'view' ? 'edit' :
      collaborator.accessLevel === 'edit' ? 'admin' : 'view';

    setCollaborators(
      collaborators.map(c =>
        c.id === collaborator.id ? { ...c, accessLevel: newLevel } : c
      )
    );

    const levelName = newLevel === 'admin' ? 'Admin' :
                     newLevel === 'edit' ? 'Edit' : 'View';

    Alert.alert(
      'Access Level Changed',
      `${collaborator.name} now has ${levelName} access`,
    );
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareLink);
      Alert.alert('Copied!', 'Share link copied to clipboard.');
    } catch (error) {
      logger.error('Failed to copy link', error);
      Alert.alert('Error', 'Failed to copy link. Please try again.');
    }
  };

  const handleShare = async () => {
    try {
      const message = `Check out my tile cutting project: ${project?.name}\n\n${shareLink}`;

      if (Platform.OS !== 'web') {
        await Sharing.shareAsync({
          message,
          title: `Share ${project?.name}`,
          dialogTitle: 'Share Project',
        });
      } else if (navigator.share) {
        await navigator.share({
          title: `Share ${project?.name}`,
          text: message,
          url: shareLink,
        });
      }
    } catch (error) {
      logger.error('Failed to share', error);
      Alert.alert('Error', 'Failed to share. Please try again.');
    }
  };

  if (isLoading || !project) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <ActivityIndicator size="large" color={theme.colors.primary} />
          <Text style={styles.loadingText}>Loading project...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <ScrollView>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
              accessibilityLabel="Go back"
              accessibilityRole="button"
            >
              <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Share Settings</Text>
          </View>

          <Card style={styles.card}>
            <Card.Title title="Project Information" />
            <Card.Content>
              <Text style={styles.infoText}>Project: {project.name}</Text>
              <Text style={styles.infoText}>ID: {project.id}</Text>
              <Divider style={styles.divider} />
              <View style={styles.shareLinkRow}>
                <Text style={styles.linkLabel}>Share Link:</Text>
                <Text style={styles.link} numberOfLines={1}>
                  {shareLink}
                </Text>
                <TouchableOpacity
                  onPress={handleCopyLink}
                  style={styles.copyButton}
                  accessibilityLabel="Copy share link"
                  accessibilityRole="button"
                >
                  <Ionicons name="copy-outline" size={20} color={theme.colors.primary} />
                </TouchableOpacity>
              </View>
              <Divider style={styles.divider} />
              <View style={styles.switchRow}>
                <Text style={styles.switchLabel}>Public Project</Text>
                <Switch
                  value={isPublic}
                  onValueChange={setIsPublic}
                  accessibilityLabel="Toggle project visibility"
                />
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Title title="Collaborators" />
            <Card.Content>
              {collaborators.length === 0 ? (
                <View style={styles.emptyState}>
                  <Ionicons name="people-outline" size={48} color={theme.colors.textSecondary} />
                  <Text style={styles.emptyText}>No collaborators yet</Text>
                  <Text style={styles.emptySubtext}>Add people to collaborate on this project</Text>
                </View>
              ) : (
                <List>
                  <List.Item
                    left={() => (
                      <Avatar.Text
                        label={collaborators[0].name.charAt(0).toUpperCase()}
                        size={40}
                        style={styles.avatar}
                      />
                    )}
                    title={collaborators[0].name}
                    description={collaborators[0].email}
                    right={() => (
                      <Chip
                        icon={collaborators[0].accessLevel === 'admin' ? 'shield-account' : 'eye'}
                        mode="outlined"
                        compact
                      >
                        {collaborators[0].accessLevel}
                      </Chip>
                    )}
                  />
                  {collaborators.slice(1).map((collaborator, index) => (
                    <List.Item
                      key={collaborator.id}
                      left={() => (
                        <Avatar.Text
                          label={collaborator.name.charAt(0).toUpperCase()}
                          size={32}
                          style={styles.avatar}
                        />
                      )}
                      title={collaborator.name}
                      description={collaborator.email}
                      right={() => (
                        <Chip
                          icon={collaborator.accessLevel === 'admin' ? 'shield-account' : 'eye'}
                          mode="outlined"
                          compact
                        >
                          {collaborator.accessLevel}
                        </Chip>
                      )}
                    />
                  ))}
                </List>
              )}

              <Divider style={styles.divider} />

              <TextInput
                style={styles.input}
                label="Add Collaborator (email)"
                value={newCollaboratorEmail}
                onChangeText={setNewCollaboratorEmail}
                placeholder="user@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                accessibilityLabel="Add collaborator email"
              />

              <View style={styles.buttonRow}>
                <Button
                  mode="outlined"
                  onPress={handleAddCollaborator}
                  disabled={!newCollaboratorEmail.trim()}
                  accessibilityLabel="Add collaborator"
                  accessibilityRole="button"
                >
                  <Ionicons name="person-add" size={18} color={theme.colors.primary} style={{ marginRight: 8 }} />
                  Add Collaborator
                </Button>
              </View>
            </Card.Content>
          </Card>

          <Card style={styles.card}>
            <Card.Title title="Quick Actions" />
            <Card.Content>
              <Button
                mode="contained"
                onPress={handleShare}
                style={styles.actionButton}
                accessibilityLabel="Share project link"
                accessibilityRole="button"
              >
                <Ionicons name="share-social" size={20} color="white" style={{ marginRight: 8 }} />
                Share Project Link
              </Button>
            </Card.Content>
          </Card>
        </ScrollView>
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
  backButton: {
    padding: theme.spacing.sm,
    borderRadius: theme.borderRadius.sm,
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.xl,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  card: {
    marginBottom: theme.spacing.lg,
  },
  infoText: {
    fontSize: 16,
    color: theme.colors.text,
    marginBottom: theme.spacing.sm,
  },
  shareLinkRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  linkLabel: {
    fontSize: 16,
    color: theme.colors.text,
    fontWeight: '500',
  },
  link: {
    flex: 1,
    fontSize: 14,
    color: theme.colors.primary,
    marginLeft: theme.spacing.sm,
  },
  copyButton: {
    padding: theme.spacing.xs,
    marginLeft: theme.spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: theme.spacing.md,
  },
  switchLabel: {
    fontSize: 16,
    color: theme.colors.text,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl * 2,
  },
  emptyText: {
    fontSize: theme.typography.fontSize.lg,
    color: theme.colors.text,
    fontWeight: 'bold',
    marginTop: theme.spacing.md,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginTop: theme.spacing.sm,
    textAlign: 'center',
  },
  avatar: {
    backgroundColor: theme.colors.primary,
  },
  divider: {
    marginTop: theme.spacing.md,
  },
  input: {
    marginBottom: theme.spacing.md,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    marginTop: theme.spacing.md,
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
});

export default ShareProjectDetailScreen;
