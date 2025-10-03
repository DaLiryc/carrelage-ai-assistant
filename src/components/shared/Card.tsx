import React from 'react';
import type { ReactNode } from 'react';
import {
    View,
    Text,
    StyleSheet,
  } from 'react-native';
import theme from '../../utils/theme';

interface CardProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  style?: any;
  titleStyle?: any;
  subtitleStyle?: any;
  contentStyle?: any;
  elevation?: 0 | 1 | 2 | 3 | 4 | 5;
  testID?: string;
}

/**
 * A reusable card component for displaying content in a contained area
 */
const styles = StyleSheet.create({
    container: {
      backgroundColor: theme.colors.white,
      borderRadius: theme.borderRadius.md,
      overflow: 'hidden',
      marginVertical: theme.spacing.sm,
    },
    header: {
      padding: theme.spacing.md,
      borderBottomWidth: 1,
      borderBottomColor: 'rgba(0,0,0,0.05)',
    },
    title: {
      fontSize: theme.typography.fontSize.lg,
      fontWeight: '700',
      color: theme.colors.text,
      marginBottom: theme.spacing.xs,
    },
    subtitle: {
      fontSize: theme.typography.fontSize.md,
      color: 'rgba(0,0,0,0.6)',
    },
    content: {
      padding: theme.spacing.md,
    },
    elevation0: {
      borderWidth: 1,
      borderColor: 'rgba(0,0,0,0.1)',
    },
    elevation1: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.18,
      shadowRadius: 1.0,
      elevation: 1,
    },
    elevation2: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.20,
      shadowRadius: 1.41,
      elevation: 2,
    },
    elevation3: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.22,
      shadowRadius: 2.22,
      elevation: 3,
    },
    elevation4: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 4,
    },
    elevation5: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 5 },
      shadowOpacity: 0.30,
      shadowRadius: 4.65,
      elevation: 5,
    },
  });

/**
 * A reusable card component for displaying content in a contained area
 */
const Card = ({
  title,
  subtitle,
  children,
  style,
  titleStyle,
  subtitleStyle,
  contentStyle,
  elevation = 1,
  testID,
}: CardProps): ReactNode => {
  return (
    <View
      style={[
        styles.container,
        styles[`elevation${elevation}`],
        style
      ]}
      testID={testID}
    >
      {(title || subtitle) && (
        <View style={styles.header}>
          {title && <Text style={[styles.title, titleStyle]}>{title}</Text>}
          {subtitle && <Text style={[styles.subtitle, subtitleStyle]}>{subtitle}</Text>}
        </View>
      )}
      <View style={[styles.content, contentStyle]}>
        {children}
      </View>
    </View>
  );
};

export default Card;