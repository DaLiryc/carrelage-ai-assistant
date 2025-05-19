/**
 * PatternTutorialsScreen.tsx
 * Screen component that displays a list of available tile pattern tutorials
 * and allows users to view detailed installation guides for each pattern
 */

import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Paragraph, Button, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import PatternTutorial from '../components/tutorials/PatternTutorial';

const patterns = [
  {
    id: 'grid',
    title: 'Grid Pattern',
    description: 'Classic straight-lay pattern, perfect for beginners',
    difficulty: 'Beginner',
  },
  {
    id: 'brick',
    title: 'Brick Pattern',
    description: 'Offset pattern that adds visual interest',
    difficulty: 'Intermediate',
  },
  {
    id: 'herringbone',
    title: 'Herringbone Pattern',
    description: 'Elegant diagonal pattern with alternating directions',
    difficulty: 'Advanced',
  },
  {
    id: 'diagonal',
    title: 'Diagonal Pattern',
    description: 'Dynamic 45-degree angle pattern',
    difficulty: 'Intermediate',
  },
  {
    id: 'basketweave',
    title: 'Basketweave Pattern',
    description: 'Intricate pattern with alternating horizontal and vertical tiles',
    difficulty: 'Advanced',
  },
];

export const PatternTutorialsScreen: React.FC = () => {
  const [selectedPattern, setSelectedPattern] = useState<string | null>(null);
  const theme = useTheme();
  const navigation = useNavigation();

  const handlePatternSelect = (patternId: string) => {
    setSelectedPattern(patternId);
  };

  const handleBack = () => {
    setSelectedPattern(null);
  };

  if (selectedPattern) {
    return (
      <View style={styles.container}>
        <Button
          mode="text"
          onPress={handleBack}
          style={styles.backButton}
        >
          ← Back to Patterns
        </Button>
        <PatternTutorial patternType={selectedPattern as any} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Title style={styles.header}>Tile Pattern Tutorials</Title>
      <Paragraph style={styles.subheader}>
        Select a pattern to view detailed installation instructions and tips
      </Paragraph>
      
      {patterns.map((pattern) => (
        <Card
          key={pattern.id}
          style={styles.card}
          onPress={() => handlePatternSelect(pattern.id)}
        >
          <Card.Content>
            <Title>{pattern.title}</Title>
            <Paragraph>{pattern.description}</Paragraph>
            <Paragraph style={styles.difficulty}>
              Difficulty: {pattern.difficulty}
            </Paragraph>
          </Card.Content>
          <Card.Actions>
            <Button onPress={() => handlePatternSelect(pattern.id)}>
              View Tutorial
            </Button>
          </Card.Actions>
        </Card>
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subheader: {
    fontSize: 16,
    marginBottom: 24,
    opacity: 0.7,
  },
  card: {
    marginBottom: 16,
  },
  difficulty: {
    marginTop: 8,
    opacity: 0.7,
  },
  backButton: {
    marginBottom: 16,
  },
});

export default PatternTutorialsScreen; 