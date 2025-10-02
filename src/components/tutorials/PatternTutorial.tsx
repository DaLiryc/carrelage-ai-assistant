/**
 * PatternTutorial.tsx
 * Component for displaying pattern-specific tutorials and installation guides
 * Includes step-by-step instructions, tips, and visual guides for each tile pattern
 */

import React from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { Card, Title, Paragraph, Button } from 'react-native-paper';
import { useTheme } from 'react-native-paper';

interface PatternTutorialProps {
  patternType: 'grid' | 'brick' | 'herringbone' | 'diagonal' | 'basketweave';
}

const patternData = {
  grid: {
    title: 'Grid Pattern Tutorial',
    difficulty: 'Beginner',
    steps: [
      'Start from the center of the room',
      'Lay tiles in a straight grid pattern',
      'Use spacers to maintain consistent grout lines',
      'Cut edge tiles as needed',
    ],
    tips: [
      'Use a chalk line to mark your starting point',
      'Keep grout lines aligned for a professional look',
      'Plan your layout to minimize cuts',
    ],
  },
  brick: {
    title: 'Brick Pattern Tutorial',
    difficulty: 'Intermediate',
    steps: [
      'Start from the center of the room',
      'Offset each row by half a tile',
      'Maintain consistent spacing',
      'Cut edge tiles to fit',
    ],
    tips: [
      'Use a tile spacer for consistent offset',
      'Plan your layout to avoid small cuts at edges',
      'Consider the visual flow of the pattern',
    ],
  },
  herringbone: {
    title: 'Herringbone Pattern Tutorial',
    difficulty: 'Advanced',
    steps: [
      'Start from the center of the room',
      'Lay tiles at 45-degree angles',
      'Alternate direction for each tile',
      'Use spacers to maintain alignment',
    ],
    tips: [
      'Use a guide board for consistent angles',
      'Plan your layout carefully before starting',
      'Consider using smaller tiles for better control',
    ],
  },
  diagonal: {
    title: 'Diagonal Pattern Tutorial',
    difficulty: 'Intermediate',
    steps: [
      'Start from the center of the room',
      'Lay tiles at 45-degree angles',
      'Maintain consistent spacing',
      'Cut edge tiles to fit',
    ],
    tips: [
      'Use a guide board for consistent angles',
      'Plan your layout to minimize waste',
      'Consider the visual impact of the pattern',
    ],
  },
  basketweave: {
    title: 'Basketweave Pattern Tutorial',
    difficulty: 'Advanced',
    steps: [
      'Start from the center of the room',
      'Alternate horizontal and vertical tiles',
      'Maintain consistent spacing',
      'Cut edge tiles to fit',
    ],
    tips: [
      'Use a guide board for consistent alignment',
      'Plan your layout carefully before starting',
      'Consider using smaller tiles for better control',
    ],
  },
};

export const PatternTutorial: React.FC<PatternTutorialProps> = ({ patternType }) => {
  const theme = useTheme();
  const pattern = patternData[patternType];

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.title}>{pattern.title}</Title>
          <Paragraph style={styles.difficulty}>Difficulty: {pattern.difficulty}</Paragraph>
          
          <Title style={styles.sectionTitle}>Installation Steps</Title>
          {pattern.steps.map((step, index) => (
            <View key={index} style={styles.stepContainer}>
              <Text style={styles.stepNumber}>{index + 1}</Text>
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}

          <Title style={styles.sectionTitle}>Pro Tips</Title>
          {pattern.tips.map((tip, index) => (
            <View key={index} style={styles.tipContainer}>
              <Text style={styles.tipText}>• {tip}</Text>
            </View>
          ))}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  card: {
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  difficulty: {
    fontSize: 16,
    marginBottom: 16,
    opacity: 0.7,
  },
  sectionTitle: {
    fontSize: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  stepContainer: {
    flexDirection: 'row',
    marginBottom: 12,
    alignItems: 'flex-start',
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#007AFF',
    color: 'white',
    textAlign: 'center',
    lineHeight: 24,
    marginRight: 12,
  },
  stepText: {
    flex: 1,
    fontSize: 16,
    lineHeight: 24,
  },
  tipContainer: {
    marginBottom: 8,
  },
  tipText: {
    fontSize: 16,
    lineHeight: 24,
  },
});

export default PatternTutorial; 