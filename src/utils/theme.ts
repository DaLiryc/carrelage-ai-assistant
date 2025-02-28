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
  ...DefaultTheme,
  roundness: 8,
  colors: {
    ...DefaultTheme.colors,
    primary: themeColors.primaryBlue,
    accent: themeColors.accentTeal,
    background: themeColors.white,
    surface: themeColors.white,
    text: themeColors.darkGray,
    error: themeColors.error,
    success: themeColors.success,
    warning: themeColors.warning,
    disabled: themeColors.lightGray,
    placeholder: themeColors.darkGray + '80', // 50% opacity
    backdrop: themeColors.darkGray + '40',  // 25% opacity
    notification: themeColors.primaryBlue,
  },
  fonts: {
    ...baseFonts,
    ...textVariants,
  },
  spacing,
  fontSizes,
  fontWeights,
  themeColors,
};

export default theme; 