import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator, Alert, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation, RouteProp } from '@react-navigation/native';
import { Text } from 'react-native-paper';
import { RootStackParamList } from '../../navigation/types';
import { PatternRecommendations } from '../../components/patterns/PatternRecommendations';
import { getPatternRecommendations, DifficultyRating } from '../../utils/patternRecommendations';
import { useProject } from '../../contexts/ProjectContext';
import { theme } from '../../utils/theme';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';

type PatternRecommendationsRouteProp = RouteProp<RootStackParamList, 'PatternRecommendations'>;

const PatternRecommendationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { currentProject, updateTileConfig } = useProject();
  
  const [recommendations, setRecommendations] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dismissedPatterns, setDismissedPatterns] = useState<string[]>([]);
  const [userSkillLevel, setUserSkillLevel] = useState<DifficultyRating>('Intermediate');

  useEffect(() => {
    loadRecommendations();
  }, [currentProject, userSkillLevel]);

  const loadRecommendations = async () => {
    setLoading(true);
    try {
      if (currentProject?.tileConfig) {
        const result = getPatternRecommendations(currentProject, userSkillLevel);
        setRecommendations(result);
      }
    } catch (error) {
      console.error('Error loading recommendations:', error);
      Alert.alert('Error', 'Failed to load pattern recommendations. Please check your project settings.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyPattern = useCallback((pattern: string) => {
    if (!currentProject?.tileConfig) {
      Alert.alert('Error', 'No tile configuration found. Please set up your tile configuration first.');
      return;
    }

    Alert.alert(
      'Apply Pattern',
      `Apply ${pattern} pattern to your project?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Apply',
          onPress: async () => {
            try {
              await updateTileConfig({
                ...currentProject.tileConfig,
                pattern: pattern as any,
              });
              
              Alert.alert(
                'Pattern Applied',
                `The ${pattern} pattern has been applied to your project.`,
                [
                  {
                    text: 'View Tutorial',
                    onPress: () => navigation.navigate('PatternTutorials' as never),
                  },
                  {
                    text: 'OK',
                    onPress: () => navigation.goBack(),
                  },
                ]
              );
            } catch (error) {
              console.error('Error applying pattern:', error);
              Alert.alert('Error', 'Failed to apply pattern. Please try again.');
            }
          },
        },
      ]
    );
  }, [currentProject, updateTileConfig, navigation]);

  const handleDismiss = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  const handleDismissPattern = useCallback((pattern: string) => {
    setDismissedPatterns(prev => [...prev, pattern]);
  }, []);

  const handleSkillLevelChange = useCallback((level: DifficultyRating) => {
    setUserSkillLevel(level);
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={theme.colors.primary} />
      </View>
    );
  }

  if (!recommendations) {
    return (
      <View style={styles.emptyContainer}>
        <View style={styles.emptyContent}>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>📐</Text>
          </View>
          <Text style={styles.emptyTitle}>No Recommendations Available</Text>
          <Text style={styles.emptyMessage}>
            Complete your room measurements and tile configuration to receive personalized pattern recommendations.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.skillLevelSelector}>
        <Text style={styles.skillLevelLabel}>Your Experience Level:</Text>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.skillLevelScrollContent}
        >
          {(['Beginner', 'Intermediate', 'Advanced', 'Expert'] as DifficultyRating[]).map((level) => (
            <TouchableOpacity
              key={level}
              style={[
                styles.skillLevelButton,
                userSkillLevel === level && styles.skillLevelButtonActive,
              ]}
              onPress={() => handleSkillLevelChange(level)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.skillLevelButtonText,
                  userSkillLevel === level && styles.skillLevelButtonTextActive,
                ]}
              >
                {level}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <PatternRecommendations
        recommendations={recommendations}
        onApplyPattern={handleApplyPattern}
        onDismiss={handleDismiss}
        onDismissPattern={handleDismissPattern}
        dismissedPatterns={dismissedPatterns}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
    padding: theme.spacing.xl,
  },
  emptyContent: {
    alignItems: 'center',
    maxWidth: 300,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: theme.spacing.l,
  },
  icon: {
    fontSize: 40,
  },
  emptyTitle: {
    ...theme.typography.h2,
    textAlign: 'center',
    marginBottom: theme.spacing.m,
  },
  emptyMessage: {
    ...theme.typography.body,
    textAlign: 'center',
    color: theme.colors.textSecondary,
  },
  skillLevelSelector: {
    backgroundColor: theme.colors.surface,
    padding: theme.spacing.m,
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.border,
  },
  skillLevelLabel: {
    ...theme.typography.body,
    fontWeight: '600',
    marginBottom: theme.spacing.m,
  },
  skillLevelScrollContent: {
    flexDirection: 'row',
    paddingHorizontal: theme.spacing.s,
  },
  skillLevelButton: {
    backgroundColor: theme.colors.background,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.borderRadius.m,
    paddingVertical: theme.spacing.s,
    paddingHorizontal: theme.spacing.m,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    marginRight: theme.spacing.s,
  },
  skillLevelButtonActive: {
    backgroundColor: theme.colors.primary,
    borderColor: theme.colors.primary,
  },
  skillLevelButtonText: {
    ...theme.typography.button,
    color: theme.colors.text,
    fontSize: 12,
  },
  skillLevelButtonTextActive: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default PatternRecommendationsScreen;
