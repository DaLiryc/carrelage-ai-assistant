import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity, 
  StyleProp, 
  ViewStyle,
  TextStyle
} from 'react-native';
import theme from '../../utils/theme';

interface ModalHeaderProps {
  title: string;
  onClose?: () => void;
  containerStyle?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * A header component for modals with a title and optional close button
 */
const ModalHeader = ({ title, onClose, containerStyle, titleStyle, testID }: ModalHeaderProps) => {
  return (
    <View style={[styles.container, containerStyle]} testID={testID}>
      <Text style={[styles.title, titleStyle]} numberOfLines={1}>
        {title}
      </Text>
      
      {onClose && (
        <TouchableOpacity 
          style={styles.closeButton} 
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Close modal"
        >
          <Text style={styles.closeButtonText}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    backgroundColor: theme.colors.primary,
  },
  title: {
    fontSize: theme.fontSizes.lg,
    fontWeight: theme.fontWeights.bold,
    color: theme.themeColors.white,
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: theme.spacing.sm,
  },
  closeButtonText: {
    color: theme.themeColors.white,
    fontSize: theme.fontSizes.md,
    fontWeight: theme.fontWeights.bold,
  },
});

export default ModalHeader; 