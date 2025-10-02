import { DefaultTheme } from 'react-native-paper';

const themeColors = {
  // Primary Colors
  primaryBlue: '#1A73E8',
  accentTeal: '#00C4B4',
  
  // Secondary Colors
  darkGray: '#333333',
  lightGray: '#F5F5F5',
  white: '#FFFFFF',
  
  // Semantic Colors
  success: '#34A853',
  warning: '#FBBC04',
  error: '#EA4335',
  
  // States
  primaryLight: '#D2E3FC',
  primaryDark: '#0D47A1',
  accentLight: '#B2EBE6',
  accentDark: '#018786',
};

const spacing = {
  xs: 4,   // 0.25rem
  sm: 8,   // 0.5rem
  md: 16,  // 1rem
  lg: 24,  // 1.5rem
  xl: 32,  // 2rem
  xxl: 48, // 3rem
};

const fontSizes = {
  xs: 12,   // 0.75rem
  sm: 14,   // 0.875rem
  md: 16,   // 1rem
  lg: 18,   // 1.125rem
  xl: 20,   // 1.25rem
  xxl: 24,  // 1.5rem
  xxxl: 30, // 1.875rem
  xxxxl: 36 // 2.25rem
};

const fontWeights = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
};

// Define the base font configurations
const baseFonts = {
  regular: {
    fontFamily: 'Inter-Regular',
    fontWeight: fontWeights.regular as any,
  },
  medium: {
    fontFamily: 'Inter-Medium',
    fontWeight: fontWeights.medium as any,
  },
  semibold: {
    fontFamily: 'Inter-SemiBold',
    fontWeight: fontWeights.semibold as any,
  },
  bold: {
    fontFamily: 'Inter-Bold',
    fontWeight: fontWeights.bold as any,
  },
};

// Add all the required text variants for react-native-paper
const textVariants = {
  displayLarge: baseFonts.regular,
  displayMedium: baseFonts.regular,
  displaySmall: baseFonts.regular,
  
  headlineLarge: baseFonts.regular,
  headlineMedium: baseFonts.regular,
  headlineSmall: baseFonts.regular,
  
  titleLarge: baseFonts.medium,
  titleMedium: baseFonts.medium,
  titleSmall: baseFonts.medium,
  
  labelLarge: baseFonts.medium,
  labelMedium: baseFonts.medium,
  labelSmall: baseFonts.medium,
  
  bodyLarge: baseFonts.regular,
  bodyMedium: baseFonts.regular,
  bodySmall: baseFonts.regular,
};

const theme = {
  colors: {
    primary: '#007AFF',
    secondary: '#5856D6',
    background: '#FFFFFF',
    surface: '#F2F2F7',
    text: '#000000',
    textSecondary: '#8E8E93',
    border: '#C6C6C8',
    error: '#FF3B30',
    success: '#34C759',
    warning: '#FF9500',
    info: '#5856D6',
    disabled: '#C7C7CC',
    inputBackground: '#FFFFFF',
    white: '#FFFFFF',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: 'bold',
    },
    h2: {
      fontSize: 24,
      fontWeight: 'bold',
    },
    h3: {
      fontSize: 20,
      fontWeight: 'bold',
    },
    body: {
      fontSize: 16,
    },
    caption: {
      fontSize: 14,
    },
    fontSize: {
      lg: 18,
      md: 16,
      sm: 14,
      xl: 20,
      xxl: 24,
      xs: 12,
    },
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  elevation: {
    none: 0,
    xs: 1,
    sm: 2,
    md: 4,
    lg: 8,
    xl: 16,
  },
  themeColors: {
    white: '#ffffff',
    background: '#f5f5f5',
    error: '#d32f2f',
    success: '#4caf50',
    warning: '#ff9800',
    info: '#2196f3',
  },
  roundness: 8,
  fonts: {
    ...baseFonts,
    ...textVariants,
  },
  fontSizes,
  fontWeights,
};

export default theme; 