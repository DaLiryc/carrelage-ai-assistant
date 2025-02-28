import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { Text, Button, useTheme } from 'react-native-paper';
import { MaterialCommunityIcons } from '../../utils/web/vector-icons-polyfill';

interface ErrorStateProps {
  title?: string;
  message?: string;
  icon?: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const ErrorState = ({
  title = 'Connection Error',
  message = 'Unable to connect to the server. Please check your internet connection and try again.',
  icon = 'wifi-off',
  actionLabel = 'Retry',
  onAction,
}: ErrorStateProps): JSX.Element => {
  const theme = useTheme();

  return (
    <View style={styles.container}>
      <MaterialCommunityIcons
        name={icon}
        size={64}
        color={theme.colors.error}
        style={styles.icon}
      />
      <Text variant="headlineMedium" style={[styles.title, { color: theme.colors.error }]}>
        {title}
      </Text>
      <Text variant="bodyLarge" style={[styles.message, { color: theme.colors.onSurfaceVariant }]}>
        {message}
      </Text>
      {onAction && (
        <Button
          mode="contained"
          onPress={onAction}
          style={styles.button}
          contentStyle={styles.buttonContent}
        >
          {actionLabel}
        </Button>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    ...Platform.select({
      web: {
        maxWidth: 600,
        alignSelf: 'center',
      },
    }),
  },
  icon: {
    marginBottom: 16,
  },
  title: {
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
  },
  button: {
    minWidth: 120,
  },
  buttonContent: {
    paddingHorizontal: 24,
    paddingVertical: 8,
  },
}); 