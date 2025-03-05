import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Card, Title, Text } from 'react-native-paper';
import { Ionicons } from '@expo/vector-icons';
import { TilePattern } from '../../types/tileConfig';

interface PatternOption {
  value: TilePattern;
  label: string;
  description: string;
  icon: string;
}

const PATTERN_OPTIONS: PatternOption[] = [
  {
    value: 'grid',
    label: 'Grid',
    description: 'Traditional grid pattern with aligned tiles',
    icon: 'grid-outline',
  },
  {
    value: 'diagonal',
    label: 'Diagonal',
    description: '45-degree rotated grid pattern',
    icon: 'diamond-outline',
  },
  {
    value: 'herringbone',
    label: 'Herringbone',
    description: 'Classic V-shaped pattern',
    icon: 'chevron-up-outline',
  },
  {
    value: 'brick',
    label: 'Brick',
    description: 'Offset pattern similar to brickwork',
    icon: 'reorder-three-outline',
  },
  {
    value: 'basketweave',
    label: 'Basketweave',
    description: 'Interwoven pattern resembling a basket',
    icon: 'apps-outline',
  },
];

interface PatternSelectorProps {
  selectedPattern: TilePattern;
  onSelectPattern: (pattern: TilePattern) => void;
}

const PatternSelector: React.FC<PatternSelectorProps> = ({
  selectedPattern,
  onSelectPattern,
}) => {
  return (
    <View style={styles.container}>
      <Title style={styles.title}>Pattern</Title>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {PATTERN_OPTIONS.map((pattern) => (
          <Card
            key={pattern.value}
            style={[
              styles.card,
              selectedPattern === pattern.value && styles.selectedCard,
            ]}
            onPress={() => onSelectPattern(pattern.value)}
          >
            <Card.Content style={styles.cardContent}>
              <Ionicons name={pattern.icon as any} size={32} color="#000" />
              <Title style={styles.patternTitle}>{pattern.label}</Title>
              <Text style={styles.description}>{pattern.description}</Text>
            </Card.Content>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    fontSize: 16,
    marginBottom: 8,
  },
  scrollContent: {
    paddingRight: 16,
  },
  card: {
    width: 160,
    marginRight: 16,
  },
  selectedCard: {
    borderColor: '#2196F3',
    borderWidth: 2,
  },
  cardContent: {
    alignItems: 'center',
  },
  patternTitle: {
    fontSize: 16,
    marginTop: 8,
    marginBottom: 4,
  },
  description: {
    fontSize: 12,
    textAlign: 'center',
    color: '#666',
  },
});

export default PatternSelector; 