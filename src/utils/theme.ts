import { Platform, Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const colors = {
  primary: {
    50: '#E3F2FD',
    100: '#BAE7FF',
    200: '#7DD3FC',
    300: '#38BDF8',
    400: '#0EA5E9',
    500: '#007AFF',
    600: '#0062CC',
    700: '#004A99',
    800: '#003166',
    900: '#001833',
    DEFAULT: '#007AFF',
  },
  secondary: {
    50: '#F1F5F9',
    100: '#E2E8F0',
    200: '#C5CFD6',
    300: '#A4B4BE',
    400: '#7D99A8',
    500: '#5856D6',
    600: '#4543AC',
    700: '#353495',
    800: '#27257E',
    900: '#1B1867',
    DEFAULT: '#5856D6',
  },
  semantic: {
    success: {
      50: '#E6F4EA',
      100: '#9AE6B4',
      500: '#34C759',
      600: '#2DA44A',
      DEFAULT: '#34C759',
    },
    warning: {
      50: '#FFF7ED',
      100: '#FDE68A',
      500: '#FF9500',
      600: '#E68300',
      DEFAULT: '#FF9500',
    },
    error: {
      50: '#FEE2E2',
      100: '#FECACA',
      500: '#FF3B30',
      600: '#E6301A',
      DEFAULT: '#FF3B30',
    },
    info: {
      50: '#E8F4FD',
      100: '#9DD1F2',
      500: '#5856D6',
      600: '#46445B',
      DEFAULT: '#5856D6',
    },
  },
  neutral: {
    50: '#FAFAFA',
    100: '#F5F5F5',
    200: '#EBEBEB',
    300: '#E0E0E0',
    400: '#D4D4D4',
    500: '#BCBCBC',
    600: '#A0A0A0',
    700: '#6B7280',
    800: '#495057',
    900: '#171717',
  },
  surface: {
    background: '#FFFFFF',
    surface: '#F2F2F7',
    input: '#FFFFFF',
    card: '#FFFFFF',
  },
  text: {
    primary: '#000000',
    secondary: '#8E8E93',
    tertiary: '#A0A0A0',
    disabled: '#C7C7CC',
  },
  border: {
    default: '#C6C6C8',
    light: '#EBEBEB',
    focus: '#007AFF',
  },
};

export const spacing = {
  xxxs: 2,
  xxs: 4,
  xs: 8,
  sm: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const typography = {
  fontFamily: {
    regular: 'Inter-Regular',
    medium: 'Inter-Medium',
    semibold: 'Inter-SemiBold',
    bold: 'Inter-Bold',
  },
  fontSize: {
    xxxs: 10,
    xxs: 11,
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 32,
  },
  fontWeight: {
    regular: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
  },
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const borderRadius = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const shadows = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  xs: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  sm: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const breakpoints = {
  xs: 320,
  sm: 375,
  md: 768,
  lg: 1024,
  xl: 1280,
  xxl: 1536,
};

export const zIndex = {
  dropdown: 1000,
  sticky: 1020,
  modal: 1050,
  toast: 1100,
  alert: 1200,
};

export const animation = {
  duration: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  easing: {
    default: 'ease-in-out',
    enter: 'ease-out',
    exit: 'ease-in',
  },
};

export const layout = {
  contentPadding: spacing.md,
  headerHeight: 60,
  tabBarHeight: 56,
  safeAreaPadding: spacing.xs,
};

export const isSmallScreen = width < breakpoints.sm;
export const isMediumScreen = width >= breakpoints.sm && width < breakpoints.md;
export const isLargeScreen = width >= breakpoints.md;

const theme = {
  dark: false,
  colors: {
    primary: colors.primary.DEFAULT,
    secondary: colors.secondary.DEFAULT,
    background: colors.surface.background,
    surface: colors.surface.surface,
    text: colors.text.primary,
    textSecondary: colors.text.secondary,
    border: colors.border.default,
    error: colors.semantic.error.DEFAULT,
    success: colors.semantic.success.DEFAULT,
    warning: colors.semantic.warning.DEFAULT,
    info: colors.semantic.info.DEFAULT,
    disabled: colors.text.disabled,
    inputBackground: colors.surface.input,
    white: '#FFFFFF',
  },
  spacing,
  typography,
  borderRadius,
  elevation: {
    none: 0,
    xs: 1,
    sm: 2,
    md: 4,
    lg: 8,
    xl: 16,
  },
  fontSizes: typography.fontSize,
  fontWeights: typography.fontWeight,
};

export default theme;
export type Theme = typeof theme;