// Jest setup file configuring test environment and mocks for React Native, Expo, navigation, Firebase, and theming.
import React from 'react';
import { expect } from '@jest/globals';
import '@testing-library/jest-native/extend-expect';
import 'react-native-gesture-handler/jestSetup';
import { MD3LightTheme } from 'react-native-paper';
import { NativeModules } from 'react-native';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
}));

// Mock theme colors
const mockTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#4a6da7',
    onPrimary: '#ffffff',
    primaryContainer: '#d1e4ff',
    onPrimaryContainer: '#001d36',
    secondary: '#f1c40f',
    onSecondary: '#ffffff',
    secondaryContainer: '#dde5f9',
    onSecondaryContainer: '#131c2c',
    tertiary: '#715573',
    onTertiary: '#ffffff',
    tertiaryContainer: '#fbd7fc',
    onTertiaryContainer: '#29132d',
    error: '#ba1a1a',
    onError: '#ffffff',
    errorContainer: '#ffdad6',
    onErrorContainer: '#410002',
    background: '#f5f5f5',
    onBackground: '#1a1c1e',
    surface: '#ffffff',
    onSurface: '#1a1c1e',
    surfaceVariant: '#dfe2eb',
    onSurfaceVariant: '#43474e',
    outline: '#73777f',
    outlineVariant: '#c3c7cf',
    shadow: '#000000',
    scrim: '#000000',
    inverseSurface: '#2f3033',
    inverseOnSurface: '#f1f0f4',
    inversePrimary: '#9ecaff',
    elevation: {
      level0: 'transparent',
      level1: '#f8f8f8',
      level2: '#f3f3f3',
      level3: '#ededed',
      level4: '#ebebeb',
      level5: '#e6e6e6',
    },
    surfaceDisabled: '#1a1c1e61',
    onSurfaceDisabled: '#1a1c1e61',
    backdrop: '#1a1c1e80',
    text: '#333333',
    disabled: '#9e9e9e',
    border: 'rgba(0,0,0,0.1)',
  },
  themeColors: {
    white: '#ffffff',
    background: '#f5f5f5',
    error: '#d32f2f',
    success: '#4caf50',
    warning: '#ff9800',
    info: '#2196f3',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  // Provide borderRadius map expected by components
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
  },
  roundness: 8,
  fontSizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
    xxxl: 30,
    xxxxl: 36,
  },
  fontWeights: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  // Provide typography map expected by screens
  typography: {
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
    },
    fontWeight: {
      regular: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },
  fonts: MD3LightTheme.fonts,
  isV3: true,
  version: 3,
};

// Mock theme module
jest.mock('./src/utils/theme', () => ({
  __esModule: true,
  default: mockTheme,
}));

// Mock react-native-camera
jest.mock('react-native-camera', () => ({
  RNCamera: {
    Constants: {
      Type: {
        back: 'back',
        front: 'front',
      },
      FlashMode: {
        on: 'on',
        off: 'off',
        auto: 'auto',
        torch: 'torch',
      },
      AutoFocus: {
        on: 'on',
        off: 'off',
      },
    },
  },
}));

// Mock Animated
jest.mock('react-native/Libraries/Animated/NativeAnimatedHelper');

// Mock Platform
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'web',
  select: jest.fn(obj => obj.web || obj.default),
}));

// Mock react-native-fs
jest.mock('react-native-fs', () => ({
  mkdir: jest.fn(),
  moveFile: jest.fn(),
  copyFile: jest.fn(),
  pathForBundle: jest.fn(),
  pathForGroup: jest.fn(),
  getFSInfo: jest.fn(),
  getAllExternalFilesDirs: jest.fn(),
  unlink: jest.fn(),
  exists: jest.fn(),
  stopDownload: jest.fn(),
  resumeDownload: jest.fn(),
  isResumable: jest.fn(),
  stopUpload: jest.fn(),
  completeHandlerIOS: jest.fn(),
  readDir: jest.fn(),
  readDirAssets: jest.fn(),
  existsAssets: jest.fn(),
  readFileAssets: jest.fn(),
  copyFileAssets: jest.fn(),
  readFile: jest.fn(),
  read: jest.fn(),
  readFileStr: jest.fn(),
  writeFile: jest.fn(),
  appendFile: jest.fn(),
  write: jest.fn(),
  downloadFile: jest.fn(),
  uploadFiles: jest.fn(),
  touch: jest.fn(),
  MainBundlePath: jest.fn(),
  CachesDirectoryPath: jest.fn(),
  DocumentDirectoryPath: jest.fn(),
  ExternalDirectoryPath: jest.fn(),
  ExternalStorageDirectoryPath: jest.fn(),
  TemporaryDirectoryPath: jest.fn(),
  LibraryDirectoryPath: jest.fn(),
  PicturesDirectoryPath: jest.fn(),
}));

// Mock console methods for cleaner test output
global.console = {
  ...console,
  log: jest.fn(),
  error: jest.fn(),
  warn: jest.fn(),
  info: jest.fn(),
  debug: jest.fn(),
};

// Add custom matchers
expect.extend({
  toHaveTextContent(received, text) {
    const hasText = (received.props.children || '').includes(text);
    return {
      message: () => `expected ${received} ${hasText ? 'not ' : ''}to have text content "${text}"`,
      pass: hasText,
    };
  },
});

// Mock react-native UIManager for navigation stack
NativeModules.UIManager = NativeModules.UIManager || {};
NativeModules.UIManager.getViewManagerConfig = NativeModules.UIManager.getViewManagerConfig || (() => ({}));

// Mock @react-navigation/stack
jest.mock('@react-navigation/stack', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    createStackNavigator: () => {
      return {
        Navigator: ({ children }) => children,
        Screen: ({ children }) => children,
      };
    },
  };
});

// Mock navigation (combine useNavigation, useRoute, and useTheme)
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: jest.fn(),
      goBack: jest.fn(),
    }),
    useRoute: () => ({
      params: {},
    }),
    useTheme: () => ({
      dark: false,
      colors: {
        primary: 'rgb(0, 122, 255)',
        background: 'rgb(242, 242, 242)',
        card: 'rgb(255, 255, 255)',
        text: 'rgb(28, 28, 30)',
        border: 'rgb(216, 216, 216)',
        notification: 'rgb(255, 59, 48)',
      },
    }),
  };
});

// Mock Firebase
jest.mock('firebase/app', () => ({
  initializeApp: jest.fn(() => ({
    name: '[DEFAULT]',
    options: {},
  })),
  getApps: jest.fn(() => []),
  getApp: jest.fn(() => ({
    name: '[DEFAULT]',
    options: {},
  })),
}));

jest.mock('firebase/auth', () => ({
  getAuth: jest.fn(() => ({
    currentUser: null,
  })),
  onAuthStateChanged: jest.fn((_auth, callback) => {
    // Immediately invoke callback with null user by default
    if (typeof callback === 'function') callback(null);
    return jest.fn();
  }),
  signInWithEmailAndPassword: jest.fn(() => Promise.resolve({ user: { uid: 'test' } })),
  createUserWithEmailAndPassword: jest.fn(() => Promise.resolve({ user: { uid: 'test' } })),
  sendPasswordResetEmail: jest.fn(() => Promise.resolve()),
  signOut: jest.fn(() => Promise.resolve()),
}));

// Mock expo modules
jest.mock('expo-print', () => ({
  printAsync: jest.fn(),
  printToFileAsync: jest.fn(),
}));

jest.mock('expo-sharing', () => ({
  shareAsync: jest.fn(),
  isAvailableAsync: jest.fn(() => Promise.resolve(true)),
}));

// Mock @expo/vector-icons
jest.mock('@expo/vector-icons', () => ({
  Ionicons: 'Ionicons',
  MaterialIcons: 'MaterialIcons',
  FontAwesome: 'FontAwesome',
}));

// Patch BackHandler on react-native
try {
  const rn = require('react-native');
  if (rn && rn.BackHandler) {
    rn.BackHandler.addEventListener = jest.fn();
    rn.BackHandler.removeEventListener = jest.fn();
  }
} catch (e) {}

// Mock SettingsManager to avoid TurboModuleRegistry errors
jest.mock('react-native/Libraries/Settings/Settings', () => ({
  get: jest.fn(() => ({})),
}));

// Mock react-native-web components
jest.mock('react-native-web', () => {
  const mockReact = require('react');
  const RN = jest.requireActual('react-native-web');
  return {
    ...RN,
    BackHandler: {
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
    View: ({ children, ...props }) => mockReact.createElement('div', props, children),
    Text: ({ children, ...props }) => mockReact.createElement('span', props, children),
    TouchableOpacity: ({ children, ...props }) => mockReact.createElement('button', props, children),
    ScrollView: ({ children, ...props }) => mockReact.createElement('div', { ...props, style: { overflow: 'auto' } }, children),
    TextInput: ({ ...props }) => mockReact.createElement('input', props),
    Image: ({ source, ...props }) => mockReact.createElement('img', { ...props, src: source?.uri || source }),
    StyleSheet: {
      create: styles => styles,
      hairlineWidth: 1,
      flatten: jest.fn(),
    },
    Dimensions: {
      get: jest.fn(() => ({ width: 375, height: 812 })),
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    },
    Animated: {
      View: ({ children, ...props }) => mockReact.createElement('div', props, children),
      createAnimatedComponent: component => component,
      timing: () => ({
        start: jest.fn(),
      }),
      spring: () => ({
        start: jest.fn(),
      }),
      Value: jest.fn(() => ({
        setValue: jest.fn(),
        interpolate: jest.fn(),
      })),
    },
  };
});

// Mock AccessibilityInfo for tests expecting announcements
jest.mock('react-native/Libraries/Components/AccessibilityInfo/AccessibilityInfo', () => ({
  announceForAccessibility: jest.fn(),
}));

// Mock window.matchMedia for responsive design testing
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: jest.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: jest.fn(),
    removeListener: jest.fn(),
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    dispatchEvent: jest.fn(),
  })),
});

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};


