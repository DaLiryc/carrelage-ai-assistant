import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  FlatList as RNFlatList, 
  TextInput as RNTextInput,
  ActivityIndicator,
  Alert
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { getAllProjects, ProjectData, isRectangularDimensions } from '../utils/storage/StorageUtils';
import { useLogger } from '../utils/Logger';
import { Ionicons } from '@expo/vector-icons';

type RootStackParamList = {
  Home: undefined;
  ProjectDetail: { projectId: string };
  ProjectsList: { purpose?: 'export' };
  Export: { projectId: string };
};

type ProjectsListScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'ProjectsList'>;
  route: RouteProp<RootStackParamList, 'ProjectsList'>;
};

const ProjectsListScreen: React.FC<ProjectsListScreenProps> = ({ navigation, route }) => {
  const logger = useLogger('ProjectsListScreen');
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'date' | 'area'>('date');
  const [filterType, setFilterType] = useState<'all' | 'rectangular' | 'irregular'>('all');
  
  // Check if we're in export mode
  const isExportMode = route.params?.purpose === 'export';
  
  useEffect(() => {
    // Log screen mount with purpose
    logger.log(`Projects List Screen mounted${isExportMode ? ' for export' : ''}`);
    
    // Load projects when the screen is focused
    const unsubscribeFocus = navigation.addListener('focus', () => {
      loadProjects();
    });
    
    // Initial load
    loadProjects();
    
    return () => {
      unsubscribeFocus();
      logger.log('Projects List Screen unmounted');
    };
  }, [navigation, isExportMode]);
  
  useEffect(() => {
    // Apply filters and sorting whenever projects, search query, sort, or filter changes
    applyFiltersAndSort();
  }, [projects, searchQuery, sortBy, filterType]);
  
  const loadProjects = async () => {
    try {
      setLoading(true);
      const loadedProjects = await getAllProjects();
      setProjects(loadedProjects);
    } catch (error) {
      Alert.alert('Error', 'Failed to load projects: ' + (error instanceof Error ? error.message : String(error)));
    } finally {
      setLoading(false);
    }
  };
  
  const applyFiltersAndSort = () => {
    let result = [...projects];
    
    // Apply room type filter
    if (filterType !== 'all') {
      result = result.filter(project => project.roomType === filterType);
    }
    
    // Apply search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      result = result.filter(project => 
        project.name.toLowerCase().includes(query)
      );
    }
    
    // Apply sorting
    result.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      } else if (sortBy === 'date') {
        return b.updatedAt - a.updatedAt;
      } else if (sortBy === 'area') {
        const areaA = getProjectArea(a);
        const areaB = getProjectArea(b);
        return areaB - areaA;
      }
      return 0;
    });
    
    setFilteredProjects(result);
  };
  
  const getProjectArea = (project: ProjectData): number => {
    if (isRectangularDimensions(project.dimensions)) {
      return project.dimensions.width * project.dimensions.length;
    } else if ('area' in project.dimensions) {
      return project.dimensions.area;
    }
    return 0;
  };
  
  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };
  
  const renderProjectItem = ({ item }: { item: ProjectData }) => {
    // Get area text based on room type
    let areaText = '';
    if (isRectangularDimensions(item.dimensions)) {
      const area = item.dimensions.width * item.dimensions.length;
      areaText = `Area: ${area.toFixed(2)} square ${item.unit}`;
    } else if ('area' in item.dimensions) {
      areaText = `Area: ${item.dimensions.area.toFixed(2)} square ${item.unit}`;
    }
    
    // Get completion status
    let status = 'Measurement Only';
    let statusColor = '#FFC107'; // Yellow for in progress
    
    if (item.tileConfig && item.layoutResults) {
      status = 'Complete';
      statusColor = '#4CAF50'; // Green for complete
    } else if (item.tileConfig) {
      status = 'Configured';
      statusColor = '#FF9800'; // Orange for configured
    }
    
    const handleProjectPress = () => {
      if (isExportMode) {
        logger.log(`Selected project for export: ${item.id}`);
        navigation.navigate('Export', { projectId: item.id });
      } else {
        logger.log(`Selected project for viewing: ${item.id}`);
        navigation.navigate('ProjectDetail', { projectId: item.id });
      }
    };
    
    return (
      <TouchableOpacity 
        style={styles.projectCard}
        onPress={handleProjectPress}
      >
        <View style={styles.projectHeader}>
          <Text style={styles.projectTitle}>{item.name}</Text>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{status}</Text>
          </View>
        </View>
        
        <Text style={styles.projectDetail}>
          Room Type: {item.roomType.charAt(0).toUpperCase() + item.roomType.slice(1)}
        </Text>
        
        {areaText && <Text style={styles.projectDetail}>{areaText}</Text>}
        
        <Text style={styles.projectDate}>
          Last updated: {formatDate(item.updatedAt)}
        </Text>
        
        {isExportMode && (
          <View style={styles.exportIndicator}>
            <Ionicons name="share-outline" size={18} color="#2196F3" />
            <Text style={styles.exportText}>Tap to export</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };
  
  const renderEmptyList = () => {
    if (loading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.emptyText}>Loading projects...</Text>
        </View>
      );
    }
    
    if (projects.length === 0) {
      return (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No projects found</Text>
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.createButtonText}>Create New Project</Text>
          </TouchableOpacity>
        </View>
      );
    }
    
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No matching projects found</Text>
        <Text style={styles.emptySubtext}>Try adjusting your search or filters</Text>
      </View>
    );
  };
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#2196F3" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {isExportMode ? 'Select Project to Export' : 'Your Projects'}
        </Text>
        <View style={styles.headerRight} />
      </View>
      
      <View style={styles.searchContainer}>
        <RNTextInput
          style={styles.searchInput}
          placeholder="Search projects..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
      
      <View style={styles.filtersContainer}>
        <Text style={styles.filtersTitle}>Sort by:</Text>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              sortBy === 'date' && styles.filterButtonActive
            ]}
            onPress={() => setSortBy('date')}
          >
            <Text style={[
              styles.filterButtonText,
              sortBy === 'date' && styles.filterButtonTextActive
            ]}>Date</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.filterButton,
              sortBy === 'name' && styles.filterButtonActive
            ]}
            onPress={() => setSortBy('name')}
          >
            <Text style={[
              styles.filterButtonText,
              sortBy === 'name' && styles.filterButtonTextActive
            ]}>Name</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.filterButton,
              sortBy === 'area' && styles.filterButtonActive
            ]}
            onPress={() => setSortBy('area')}
          >
            <Text style={[
              styles.filterButtonText,
              sortBy === 'area' && styles.filterButtonTextActive
            ]}>Area</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.filtersTitle}>Room Type:</Text>
        <View style={styles.filterButtons}>
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterType === 'all' && styles.filterButtonActive
            ]}
            onPress={() => setFilterType('all')}
          >
            <Text style={[
              styles.filterButtonText,
              filterType === 'all' && styles.filterButtonTextActive
            ]}>All</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterType === 'rectangular' && styles.filterButtonActive
            ]}
            onPress={() => setFilterType('rectangular')}
          >
            <Text style={[
              styles.filterButtonText,
              filterType === 'rectangular' && styles.filterButtonTextActive
            ]}>Rectangular</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.filterButton,
              filterType === 'irregular' && styles.filterButtonActive
            ]}
            onPress={() => setFilterType('irregular')}
          >
            <Text style={[
              styles.filterButtonText,
              filterType === 'irregular' && styles.filterButtonTextActive
            ]}>Irregular</Text>
          </TouchableOpacity>
        </View>
      </View>
      
      <RNFlatList
        data={filteredProjects}
        renderItem={renderProjectItem}
        keyExtractor={(item: ProjectData) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmptyList}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  headerRight: {
    width: 40, // Same width as back button for alignment
  },
  searchContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  searchInput: {
    height: 40,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: '#f9f9f9',
  },
  filtersContainer: {
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filtersTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#666',
    marginBottom: 8,
  },
  filterButtons: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  filterButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#2196F3',
  },
  filterButtonText: {
    fontSize: 14,
    color: '#666',
  },
  filterButtonTextActive: {
    color: 'white',
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  projectCard: {
    backgroundColor: 'white',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  projectHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  projectTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 12,
    color: 'white',
    fontWeight: 'bold',
  },
  projectDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  projectDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 8,
    textAlign: 'right',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
  createButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginTop: 16,
  },
  createButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  exportIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  exportText: {
    marginLeft: 4,
    fontSize: 14,
    color: '#2196F3',
  },
});

export default ProjectsListScreen; 