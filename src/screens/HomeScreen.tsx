import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, FlatList, ScrollView, ActivityIndicator } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { getAllProjects, ProjectData } from '../utils/storage/StorageUtils';

type RootStackParamList = {
  Home: undefined;
  Measurement: undefined;
  ProjectDetail: { projectId: string };
  ProjectsList: undefined;
  Help: undefined;
};

type HomeScreenProps = {
  navigation: StackNavigationProp<RootStackParamList, 'Home'>;
};

const HomeScreen: React.FC<HomeScreenProps> = ({ navigation }) => {
  const [projects, setProjects] = useState<ProjectData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load projects when the screen is focused
    const unsubscribe = navigation.addListener('focus', () => {
      loadProjects();
    });

    // Initial load
    loadProjects();

    return unsubscribe;
  }, [navigation]);

  const loadProjects = async () => {
    try {
      setLoading(true);
      const loadedProjects = await getAllProjects();
      // Sort by most recent first
      loadedProjects.sort((a, b) => b.updatedAt - a.updatedAt);
      setProjects(loadedProjects);
    } catch (error) {
      console.error('Error loading projects:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp);
    return date.toLocaleDateString();
  };

  const renderProjectItem = ({ item }: { item: ProjectData }) => {
    // Calculate area based on room type
    let areaText = '';
    if ('width' in item.dimensions && 'length' in item.dimensions) {
      const area = item.dimensions.width * item.dimensions.length;
      areaText = `Area: ${area.toFixed(2)} square ${item.unit}`;
    } else if ('area' in item.dimensions) {
      areaText = `Area: ${item.dimensions.area.toFixed(2)} square ${item.unit}`;
    }
    
    return (
      <TouchableOpacity 
        style={styles.projectCard}
        onPress={() => navigation.navigate('ProjectDetail', { projectId: item.id })}
      >
        <Text style={styles.projectTitle}>{item.name}</Text>
        <Text style={styles.projectDetail}>
          Room Type: {item.roomType.charAt(0).toUpperCase() + item.roomType.slice(1)}
        </Text>
        {areaText && <Text style={styles.projectDetail}>{areaText}</Text>}
        <Text style={styles.projectDate}>
          Last updated: {formatDate(item.updatedAt)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Tile Cutting Guide</Text>
        <Text style={styles.subtitle}>Optimize your tile layout and minimize cuts</Text>
      </View>

      <View style={styles.cardContainer}>
        <TouchableOpacity 
          style={styles.card}
          onPress={() => navigation.navigate('Measurement')}
        >
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>New Project</Text>
            <Text style={styles.cardDescription}>
              Start a new tiling project by measuring your room
            </Text>
          </View>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Recent Projects</Text>
            
            {loading ? (
              <ActivityIndicator size="small" color="#2196F3" style={styles.loader} />
            ) : projects.length > 0 ? (
              <FlatList
                data={projects.slice(0, 3)} // Show only the 3 most recent projects
                renderItem={renderProjectItem}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
              />
            ) : (
              <Text style={styles.cardDescription}>
                No recent projects found
              </Text>
            )}
            
            {projects.length > 3 && (
              <TouchableOpacity 
                style={styles.viewAllButton}
                onPress={() => navigation.navigate('ProjectsList')}
              >
                <Text style={styles.viewAllButtonText}>View All Projects</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.card}>
          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>Help & Tutorials</Text>
            <Text style={styles.cardDescription}>
              Learn how to use the app and get the best results
            </Text>
            
            <TouchableOpacity 
              style={styles.tutorialButton}
              onPress={() => navigation.navigate('Help')}
            >
              <Text style={styles.tutorialButtonText}>View Tutorials</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#2196F3',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  cardContainer: {
    padding: 16,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: 8,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  cardContent: {
    padding: 16,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  cardDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  loader: {
    marginVertical: 20,
  },
  projectCard: {
    backgroundColor: '#f9f9f9',
    borderRadius: 4,
    padding: 12,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  projectTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  projectDetail: {
    fontSize: 14,
    color: '#666',
    marginBottom: 2,
  },
  projectDate: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
    textAlign: 'right',
  },
  tutorialButton: {
    backgroundColor: '#FF9800',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 12,
  },
  tutorialButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  viewAllButton: {
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#2196F3',
  },
  viewAllButtonText: {
    color: '#2196F3',
    fontWeight: 'bold',
  },
});

export default HomeScreen; 