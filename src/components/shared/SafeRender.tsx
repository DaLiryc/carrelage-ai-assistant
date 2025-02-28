import React from 'react';
import type { ReactNode } from 'react';
import type { StyleProp } from 'react-native';
import { View, Text, StyleSheet } from 'react-native';
import { Button } from 'react-native-paper';
import theme from '../../utils/theme';

interface Props {
  componentName: string;
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: any;
}

/**
 * A component to safely render individual screens with proper error handling
 */
export class SafeRender extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return { 
      hasError: true, 
      error,
      errorInfo: null
    };
  }

  componentDidCatch(error: Error, errorInfo: any): void {
    this.setState({
      error,
      errorInfo
    });
    console.error(`Error in ${this.props.componentName}:`, error, errorInfo);
  }

  handleReset = (): void => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null
    });
  };

  render(): ReactNode {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>
            Error in {this.props.componentName}
          </Text>
          <Text style={styles.errorMessage}>
            {this.state.error?.message || 'An unexpected error occurred'}
          </Text>
          <Button
            mode="contained"
            onPress={this.handleReset}
            style={styles.resetButton}
          >
            Try Again
          </Button>
        </View>
      );
    }

    return this.props.children;
  }
}

type Style = {
  errorContainer: StyleProp<any>;
  errorTitle: StyleProp<any>;
  errorMessage: StyleProp<any>;
  resetButton: StyleProp<any>;
};

const styles = StyleSheet.create<Style>({
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: theme.spacing.lg,
    backgroundColor: '#ffebee',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: theme.colors.error,
    marginBottom: theme.spacing.md,
  },
  errorMessage: {
    fontSize: 16,
    color: theme.colors.text,
    textAlign: 'center',
    marginBottom: theme.spacing.lg,
  },
  resetButton: {
    marginTop: theme.spacing.md,
  },
}); 