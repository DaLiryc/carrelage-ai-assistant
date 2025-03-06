/**
 * Web polyfill for react-native-vector-icons and @expo/vector-icons
 * This provides a simple implementation for vector icons on web
 */
import React from 'react';
import { Text, StyleSheet } from 'react-native';

// Define common glyphs for MaterialCommunityIcons as a fallback
const materialCommunityIconsGlyphs = {
  'wifi-off': '󰤮',
  'alert-circle': '󰀦',
  'camera-off': '󰃿',
  'check-circle': '󰄬',
  'close-circle': '󰅖',
  'information': '󰋽',
  'menu': '󰍜',
  'reload': '󰑐',
  'home': '󰋜',
  'account': '󰀄',
  'settings': '󰒓',
  'plus': '󰐕',
  'minus': '󰍴',
  'delete': '󰆴',
  'pencil': '󰏫',
  'magnify': '󰍎',
  'arrow-left': '󰁍',
  'arrow-right': '󰁔',
};

// Define common glyphs for Ionicons as a fallback
const ioniconsGlyphs = {
  'arrow-back': '←',
  'arrow-forward': '→',
  'arrow-up': '↑',
  'arrow-down': '↓',
  'add': '+',
  'remove': '-',
  'close': '×',
  'checkmark': '✓',
  'menu': '☰',
  'settings': '⚙',
  'search': '🔍',
  'home': '🏠',
  'information-circle': 'ℹ',
  'alert-circle': '⚠',
  'help-circle': '?',
};

// Create a basic icon component that renders the icon name or a fallback character
const createIconSet = (glyphMap, fontFamily) => {
  const defaultGlyphMap = glyphMap || materialCommunityIconsGlyphs;
  
  const Icon = ({ name, size, color, style, ...props }) => {
    // Use the glyph from the map or the name itself as fallback
    const glyph = defaultGlyphMap[name] || name;
    
    return (
      <Text
        selectable={false}
        style={[
          {
            fontFamily: fontFamily || 'monospace',
            fontSize: size,
            color,
            textAlign: 'center',
          },
          style,
        ]}
        {...props}
      >
        {glyph}
      </Text>
    );
  };

  Icon.defaultProps = {
    size: 24,
    color: 'black',
  };

  Icon.Button = ({ children, name, color, size, style, onPress, ...props }) => {
    const glyph = defaultGlyphMap[name] || name;
    
    return (
      <Text
        onPress={onPress}
        style={[
          styles.button,
          {
            fontSize: size,
            color,
          },
          style,
        ]}
        {...props}
      >
        {glyph} {children}
      </Text>
    );
  };

  Icon.Button.defaultProps = {
    size: 20,
    color: 'white',
  };

  // Add glyphMap to Icon for compatibility
  Icon.glyphMap = defaultGlyphMap;

  return Icon;
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 4,
    fontFamily: 'monospace',
  },
});

// Export the createIconSet function
export default createIconSet;

// Create implementations for common icon sets
export const MaterialCommunityIcons = createIconSet(materialCommunityIconsGlyphs, 'Material Community Icons');
export const MaterialIcons = createIconSet(null, 'Material Icons');
export const Ionicons = createIconSet(ioniconsGlyphs, 'Ionicons');
export const FontAwesome = createIconSet(null, 'FontAwesome');
export const FontAwesome5 = createIconSet(null, 'FontAwesome5');
export const Feather = createIconSet(null, 'Feather');
export const AntDesign = createIconSet(null, 'AntDesign');
export const Entypo = createIconSet(null, 'Entypo');
export const EvilIcons = createIconSet(null, 'EvilIcons');
export const FontAwesome6 = createIconSet(null, 'FontAwesome6');
export const Foundation = createIconSet(null, 'Foundation');
export const Fontisto = createIconSet(null, 'Fontisto');
export const Octicons = createIconSet(null, 'Octicons');
export const SimpleLineIcons = createIconSet(null, 'SimpleLineIcons');
export const Zocial = createIconSet(null, 'Zocial'); 