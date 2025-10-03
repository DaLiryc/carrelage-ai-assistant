/**
 * MultiRoomLayoutScreen.tsx
 * Screen for managing multi-room tile layout projects
 */
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert
} from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/types';
import Button from '../../components/shared/Button';
import Card from '../../components/shared/Card';
import { useLogger } from '../../utils/Logger';
import theme from '../../utils/theme';
import { Ionicons } from '@expo/vector-icons';
import {
  ProjectData,
  RoomData,
  MultiRoomProject
} from '../../types/project';
import {
  createMultiRoomProject,
  calculateMultiRoomTiles,
  validateMultiRoomProject,
  addRoomToProject,
  getAllRooms,
  calculateTotalProjectArea,
  MultiRoomCalculation
} from '../../utils/multiRoom/MultiRoomLayoutManager';

type MultiRoomLayoutScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'MultiRoomLayout'>;
  route: RouteProp<RootStackParamList, 'MultiRoomLayout'>;
};

const MultiRoomLayoutScreen: React.FC<MultiRoomLayoutScreenProps> = ({
  navigation,
  route
}) => {
  const logger = useLogger('MultiRoomLayoutScreen');
  const { projectData } = route.params;

  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [multiRoomCalculation, setMultiRoomCalculation] = useState<MultiRoomCalculation | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadProjectData();
  }, [projectData]);

  const loadProjectData = async () => {
    try {
      setIsLoading(true);

      if (projectData.multiRoomData) {
        // Multi-room project
        const allRooms = getAllRooms(projectData);
        setRooms(allRooms);

        // Calculate multi-room requirements
        const calculation = calculateMultiRoomTiles(projectData);
        setMultiRoomCalculation(calculation);
      } else {
        // Single room project - convert to multi-room structure
        const singleRoom: RoomData = {
          id: 'main-room',
          name: 'Main Room',
          roomType: projectData.roomType || 'living-room',
          dimensions: projectData.dimensions || { width: 0, length: 0 },
          area: projectData.area || 0,
          tileConfig: projectData.tileConfig
        };
        setRooms([singleRoom]);
      }
    } catch (error: any) {
      logger.error(`Error loading project data: ${error.message}`);
      Alert.alert('Error', 'Failed to load project data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddRoom = () => {
    // Navigate to room creation screen
    Alert.alert(
      'Add Room',
      'Room creation functionality will be implemented in the next update',
      [{ text: 'OK' }]
    );
  };

  const handleEditRoom = (roomId: string) => {
    const room = rooms.find(r => r.id === roomId);
    if (room) {
      Alert.alert(
        'Edit Room',
        `Edit functionality for ${room.name} will be implemented in the next update`,
        [{ text: 'OK' }]
      );
    }
  };

  const handleRemoveRoom = (roomId: string) => {
    Alert.alert(
      'Remove Room',
      'Are you sure you want to remove this room?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            const updatedRooms = rooms.filter(r => r.id !== roomId);
            setRooms(updatedRooms);
          }
        }
      ]
    );
  };

  const handleContinueToPreview = () => {
    if (rooms.length === 0) {
      Alert.alert('Error', 'At least one room is required');
      return;
    }

    // For now, use the first room for preview
    // In a full implementation, this would handle multi-room preview
    const mainRoom = rooms[0];

    const updatedProjectData: ProjectData = {
      ...projectData,
      projectType: 'multi-room',
      multiRoomData: createMultiRoomProject(mainRoom, rooms.slice(1)),
      dimensions: mainRoom.dimensions,
      area: mainRoom.area,
      tileConfig: mainRoom.tileConfig
    };

    navigation.navigate('Preview', { projectData: updatedProjectData });
  };

  const renderRoomItem = ({ item }: { item: RoomData }) => (
    <Card style={styles.roomCard}>
      <View style={styles.roomHeader}>
        <View style={styles.roomInfo}>
          <Text style={styles.roomName}>{item.name}</Text>
          <Text style={styles.roomType}>{item.roomType}</Text>
          <Text style={styles.roomDimensions}>
            {item.dimensions.width} × {item.dimensions.length} = {item.area}m²
          </Text>
        </View>
        <View style={styles.roomActions}>
          <TouchableOpacity
            style={styles.roomActionButton}
            onPress={() => handleEditRoom(item.id)}
          >
            <Ionicons name="pencil" size={20} color={theme.colors.primary} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.roomActionButton}
            onPress={() => handleRemoveRoom(item.id)}
          >
            <Ionicons name="trash" size={20} color={theme.colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    </Card>
  );

  const renderSummaryCard = () => {
    if (!multiRoomCalculation) return null;

    return (
      <Card style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Project Summary</Text>
        <View style={styles.summaryStats}>
          <Text style={styles.summaryText}>
            Total Area: {multiRoomCalculation.totalArea.toFixed(2)}m²
          </Text>
          <Text style={styles.summaryText}>
            Total Tiles: {multiRoomCalculation.totalTiles}
          </Text>
          <Text style={styles.summaryText}>
            Estimated Cost: ${multiRoomCalculation.totalCost.toFixed(2)}
          </Text>
          <Text style={styles.summaryText}>
            Rooms: {rooms.length}
          </Text>
        </View>

        {multiRoomCalculation.sharedWallSavings && (
          <View style={styles.savingsContainer}>
            <Text style={styles.savingsTitle}>Potential Savings</Text>
            <Text style={styles.savingsText}>
              {multiRoomCalculation.sharedWallSavings.description}
            </Text>
          </View>
        )}
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Multi-Room Layout</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={handleAddRoom}
          >
            <Ionicons name="add" size={24} color={theme.colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Loading project data...</Text>
            </View>
          ) : (
            <>
              {/* Project Summary */}
              {renderSummaryCard()}

              {/* Rooms List */}
              <View style={styles.roomsSection}>
                <Text style={styles.sectionTitle}>Rooms</Text>
                <FlatList
                  data={rooms}
                  renderItem={renderRoomItem}
                  keyExtractor={(item) => item.id}
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={styles.roomsList}
                  ListEmptyComponent={
                    <View style={styles.emptyContainer}>
                      <Text style={styles.emptyText}>No rooms added yet</Text>
                      <TouchableOpacity style={styles.emptyButton} onPress={handleAddRoom}>
                        <Text style={styles.emptyButtonText}>Add First Room</Text>
                      </TouchableOpacity>
                    </View>
                  }
                />
              </View>

              {/* Action Buttons */}
              <View style={styles.buttonContainer}>
                <Button
                  title="Continue to Preview"
                  onPress={handleContinueToPreview}
                  style={styles.continueButton}
                />
              </View>
            </>
          )}
        </View>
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
  },
  headerTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
  },
  addButton: {
    padding: theme.spacing.sm,
  },
  content: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
  },
  summaryCard: {
    margin: theme.spacing.lg,
    padding: theme.spacing.lg,
  },
  summaryTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.md,
  },
  summaryStats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryText: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
    minWidth: '45%',
  },
  savingsContainer: {
    marginTop: theme.spacing.md,
    padding: theme.spacing.md,
    backgroundColor: theme.colors.success || '#d4edda',
    borderRadius: theme.borderRadius.sm,
  },
  savingsTitle: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: 'bold',
    color: '#155724',
    marginBottom: theme.spacing.xs,
  },
  savingsText: {
    fontSize: theme.typography.fontSize.sm,
    color: '#155724',
  },
  roomsSection: {
    flex: 1,
  },
  sectionTitle: {
    fontSize: theme.typography.fontSize.lg,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginHorizontal: theme.spacing.lg,
    marginBottom: theme.spacing.md,
  },
  roomsList: {
    paddingHorizontal: theme.spacing.lg,
  },
  roomCard: {
    marginBottom: theme.spacing.md,
  },
  roomHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  roomInfo: {
    flex: 1,
  },
  roomName: {
    fontSize: theme.typography.fontSize.md,
    fontWeight: 'bold',
    color: theme.colors.text,
    marginBottom: theme.spacing.xs,
  },
  roomType: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.xs,
  },
  roomDimensions: {
    fontSize: theme.typography.fontSize.sm,
    color: theme.colors.textSecondary,
  },
  roomActions: {
    flexDirection: 'row',
  },
  roomActionButton: {
    padding: theme.spacing.sm,
    marginLeft: theme.spacing.sm,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: theme.spacing.xl,
  },
  emptyText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.textSecondary,
    marginBottom: theme.spacing.lg,
  },
  emptyButton: {
    paddingHorizontal: theme.spacing.lg,
    paddingVertical: theme.spacing.md,
    backgroundColor: theme.colors.primary,
    borderRadius: theme.borderRadius.sm,
  },
  emptyButtonText: {
    fontSize: theme.typography.fontSize.md,
    color: theme.colors.surface,
    fontWeight: 'bold',
  },
  buttonContainer: {
    padding: theme.spacing.lg,
  },
  continueButton: {
    width: '100%',
  },
});

export default MultiRoomLayoutScreen;