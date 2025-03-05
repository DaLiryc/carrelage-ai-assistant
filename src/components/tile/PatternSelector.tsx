import React from 'react';
import { View, StyleSheet, ScrollView, Text as RNText } from 'react-native';
import { Card, Title, Text } from 'react-native-paper';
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
    icon: '⊞',  // Unicode grid symbol
  },
  {
    value: 'diagonal',
    label: 'Diagonal',
    description: '45-degree rotated grid pattern',
    icon: '◇',  // Unicode diamond symbol
  },
  {
    value: 'herringbone',
    label: 'Herringbone',
    description: 'Classic V-shaped pattern',
    icon: '∧',  // Unicode wedge symbol
  },
  {
    value: 'brick',
    label: 'Brick',
    description: 'Offset pattern similar to brickwork',
    icon: '≡',  // Unicode identical to symbol
  },
  {
    value: 'basketweave',
    label: 'Basketweave',
    description: 'Interwoven pattern resembling a basket',
    icon: '▦',  // Unicode pattern symbol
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
              <RNText style={styles.icon}>{pattern.icon}</RNText>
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
  icon: {
    fontSize: 32,
    marginBottom: 8,
  },
});

export default PatternSelector; 