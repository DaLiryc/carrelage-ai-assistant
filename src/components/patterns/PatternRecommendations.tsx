import React from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, Card, Badge, Chip, useTheme } from 'react-native-paper';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import {
  PatternRecommendationResult,
  PatternRecommendation,
  getPatternDisplayName,
  getPatternIcon
} from '../../utils/patternRecommendations';
import { theme as appTheme } from '../../utils/theme';

interface PatternRecommendationsProps {
  recommendations: PatternRecommendationResult;
  onApplyPattern: (pattern: string) => void;
  onDismiss?: () => void;
  onDismissPattern?: (pattern: string) => void;
  dismissedPatterns?: string[];
}

export const PatternRecommendations: React.FC<PatternRecommendationsProps> = ({
  recommendations,
  onApplyPattern,
  onDismiss,
  onDismissPattern,
  dismissedPatterns = []
}) => {
  const paperTheme = useTheme();

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'High':
        return appTheme.colors.success;
      case 'Medium':
        return appTheme.colors.warning;
      case 'Low':
        return appTheme.colors.textSecondary;
      default:
        return appTheme.colors.textSecondary;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner':
        return appTheme.colors.success;
      case 'Intermediate':
        return appTheme.colors.primary;
      case 'Advanced':
        return appTheme.colors.warning;
      case 'Expert':
        return appTheme.colors.error;
      default:
        return appTheme.colors.textSecondary;
    }
  };

  const renderRecommendationCard = (
    recommendation: PatternRecommendation,
    isPrimary: boolean
  ) => {
    const isDismissed = dismissedPatterns.includes(recommendation.pattern);

    if (isDismissed) return null;

    return (
      <Card
        key={recommendation.pattern}
        style={[
          styles.card,
          isPrimary && styles.primaryCard,
          { borderColor: isPrimary ? paperTheme.colors.primary : appTheme.colors.border }
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.cardTitleRow}>
            <MaterialIcons
              name={getPatternIcon(recommendation.pattern)}
              size={isPrimary ? 32 : 24}
              color={paperTheme.colors.primary}
              style={styles.patternIcon}
            />
            <View style={styles.titleContainer}>
              <Text
                variant={isPrimary ? 'titleLarge' : 'titleMedium'}
                style={isPrimary && styles.primaryTitle}
              >
                {isPrimary ? 'Recommended: ' : ''}
                {getPatternDisplayName(recommendation.pattern)}
              </Text>
              {isPrimary && (
                <Badge
                  style={[
                    styles.confidenceBadge,
                    { backgroundColor: getConfidenceColor(recommendation.confidence) }
                  ]}
                >
                  {recommendation.confidence} Confidence
                </Badge>
              )}
            </View>
            {onDismissPattern && !isPrimary && (
              <TouchableOpacity onPress={() => onDismissPattern(recommendation.pattern)}>
                <MaterialIcons name="close" size={20} color={appTheme.colors.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Card.Content style={styles.cardContent}>
          <Text style={styles.reason}>{recommendation.reason}</Text>

          <View style={styles.metricsRow}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Difficulty</Text>
              <Chip
                textStyle={styles.metricValue}
                style={[styles.difficultyChip, { backgroundColor: getDifficultyColor(recommendation.difficulty) + '20' }]}
              >
                {recommendation.difficulty}
              </Chip>
            </View>

            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Waste Factor</Text>
              <Text style={styles.metricValue}>{(recommendation.wasteFactor * 100).toFixed(1)}%</Text>
            </View>

            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Est. Tiles</Text>
              <Text style={styles.metricValue}>{recommendation.estimatedTiles}</Text>
            </View>
          </View>

          {recommendation.wasteSavings > 0 && (
            <View style={styles.savingsContainer}>
              <MaterialIcons name="savings" size={16} color={appTheme.colors.success} />
              <Text style={[styles.savingsText, { color: appTheme.colors.success }]}>
                Save up to {recommendation.wasteSavings}% waste compared to alternatives
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.applyButton, isPrimary && styles.primaryApplyButton]}
            onPress={() => onApplyPattern(recommendation.pattern)}
          >
            <Text style={[styles.applyButtonText, isPrimary && styles.primaryApplyButtonText]}>
              {isPrimary ? 'Apply This Pattern' : 'Use This Pattern'}
            </Text>
          </TouchableOpacity>
        </Card.Content>
      </Card>
    );
  };

  const visibleAlternatives = recommendations.alternativeRecommendations.filter(
    rec => !dismissedPatterns.includes(rec.pattern)
  );

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {onDismiss && (
        <TouchableOpacity style={styles.dismissButton} onPress={onDismiss}>
          <MaterialIcons name="close" size={24} color={appTheme.colors.textSecondary} />
        </TouchableOpacity>
      )}

      <Text style={styles.sectionTitle}>Pattern Recommendations</Text>

      {renderRecommendationCard(recommendations.primaryRecommendation, true)}

      {visibleAlternatives.length > 0 && (
        <>
          <Text style={styles.subtitle}>Alternative Options</Text>
          {visibleAlternatives.map(rec => renderRecommendationCard(rec, false))}
        </>
      )}

      <View style={styles.roomAnalysisCard}>
        <Text style={styles.analysisTitle}>Room Analysis</Text>
        <View style={styles.analysisRow}>
          <Text style={styles.analysisLabel}>Shape:</Text>
          <Text style={styles.analysisValue}>
            {recommendations.roomAnalysis.shape.charAt(0).toUpperCase() +
             recommendations.roomAnalysis.shape.slice(1)}
          </Text>
        </View>
        <View style={styles.analysisRow}>
          <Text style={styles.analysisLabel}>Area:</Text>
          <Text style={styles.analysisValue}>{recommendations.roomAnalysis.area.toFixed(2)} m²</Text>
        </View>
        <View style={styles.analysisRow}>
          <Text style={styles.analysisLabel}>Room Size:</Text>
          <Text style={styles.analysisValue}>
            {recommendations.roomAnalysis.roomSizeCategory.charAt(0).toUpperCase() +
             recommendations.roomAnalysis.roomSizeCategory.slice(1)}
          </Text>
        </View>
        <View style={styles.analysisRow}>
          <Text style={styles.analysisLabel}>Tile Size:</Text>
          <Text style={styles.analysisValue}>
            {recommendations.roomAnalysis.tileSizeCategory.charAt(0).toUpperCase() +
             recommendations.roomAnalysis.tileSizeCategory.slice(1)}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    padding: appTheme.spacing.m,
  },
  dismissButton: {
    alignSelf: 'flex-end',
    padding: appTheme.spacing.s,
    marginBottom: appTheme.spacing.s,
  },
  sectionTitle: {
    ...appTheme.typography.h2,
    marginBottom: appTheme.spacing.m,
  },
  subtitle: {
    ...appTheme.typography.h3,
    marginTop: appTheme.spacing.xl,
    marginBottom: appTheme.spacing.m,
  },
  card: {
    marginBottom: appTheme.spacing.m,
    borderWidth: 1,
    elevation: 2,
  },
  primaryCard: {
    borderWidth: 2,
    elevation: 4,
  },
  cardHeader: {
    padding: appTheme.spacing.m,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  titleContainer: {
    flex: 1,
    marginLeft: appTheme.spacing.m,
  },
  primaryTitle: {
    color: appTheme.colors.primary,
  },
  patternIcon: {
    marginRight: appTheme.spacing.s,
  },
  confidenceBadge: {
    marginTop: appTheme.spacing.s,
    alignSelf: 'flex-start',
  },
  cardContent: {
    paddingTop: 0,
  },
  reason: {
    ...appTheme.typography.body,
    marginBottom: appTheme.spacing.m,
    color: appTheme.colors.text,
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: appTheme.spacing.m,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricLabel: {
    ...appTheme.typography.caption,
    marginBottom: appTheme.spacing.xs,
    color: appTheme.colors.textSecondary,
  },
  metricValue: {
    ...appTheme.typography.body,
    fontWeight: '600',
  },
  difficultyChip: {
    paddingHorizontal: appTheme.spacing.s,
  },
  savingsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: appTheme.spacing.m,
  },
  savingsText: {
    ...appTheme.typography.body,
    marginLeft: appTheme.spacing.s,
    fontWeight: '600',
  },
  applyButton: {
    backgroundColor: appTheme.colors.surface,
    padding: appTheme.spacing.m,
    borderRadius: appTheme.borderRadius.m,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: appTheme.colors.border,
  },
  primaryApplyButton: {
    backgroundColor: appTheme.colors.primary,
    borderColor: appTheme.colors.primary,
  },
  applyButtonText: {
    ...appTheme.typography.button,
    color: appTheme.colors.text,
    fontWeight: '600',
  },
  primaryApplyButtonText: {
    color: '#fff',
  },
  roomAnalysisCard: {
    backgroundColor: appTheme.colors.surface,
    padding: appTheme.spacing.m,
    borderRadius: appTheme.borderRadius.m,
    marginTop: appTheme.spacing.xl,
    marginBottom: appTheme.spacing.xxl,
  },
  analysisTitle: {
    ...appTheme.typography.h3,
    marginBottom: appTheme.spacing.m,
  },
  analysisRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: appTheme.spacing.s,
  },
  analysisLabel: {
    ...appTheme.typography.body,
    color: appTheme.colors.textSecondary,
  },
  analysisValue: {
    ...appTheme.typography.body,
    fontWeight: '600',
  },
});
