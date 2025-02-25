/**
 * Web polyfill for react-native-vector-icons
 * This provides a simple implementation for vector icons on web
 */
import React from 'react';
import { Text } from 'react-native';

// Create a basic icon component that renders a span with the icon name
const createIconSet = (glyphMap, fontFamily) => {
  const Icon = ({ name, size, color, style, ...props }) => {
    return (
      <Text
        selectable={false}
        style={[
          {
            fontFamily,
            fontSize: size,
            color,
            // Use a fallback character if the icon is not found
            // In a real implementation, you would use the actual icon font
          },
          style,
        ]}
        {...props}
      >
        {name}
      </Text>
    );
  };

  Icon.defaultProps = {
    size: 12,
    color: 'black',
  };

  Icon.Button = ({ children, name, color, size, style, ...props }) => {
    return (
      <Text
        style={[
          {
            fontFamily,
            fontSize: size,
            color,
            padding: 10,
            backgroundColor: '#eee',
            borderRadius: 5,
          },
          style,
        ]}
        {...props}
      >
        {name} {children}
      </Text>
    );
  };

  Icon.Button.defaultProps = {
    size: 12,
    color: 'black',
  };

  return Icon;
};

// Export the createIconSet function
export default createIconSet;

// Create mock implementations for common icon sets
export const MaterialIcons = createIconSet({}, 'Material Icons');
export const MaterialCommunityIcons = createIconSet({}, 'Material Community Icons');
export const Ionicons = createIconSet({}, 'Ionicons');
export const FontAwesome = createIconSet({}, 'FontAwesome');
export const FontAwesome5 = createIconSet({}, 'FontAwesome5');
export const Feather = createIconSet({}, 'Feather'); 