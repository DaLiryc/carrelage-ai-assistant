import React from 'react';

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
  startDownload: jest.fn(),
  downloadFile: jest.fn(),
  uploadFiles: jest.fn(),
  readFile: jest.fn(),
  readFileAssets: jest.fn(),
  readFileRes: jest.fn(),
  readDir: jest.fn(),
  readDirAssets: jest.fn(),
  readDirRes: jest.fn(),
  setReadable: jest.fn(),
  stat: jest.fn(),
  writeFile: jest.fn(),
  appendFile: jest.fn(),
  write: jest.fn(),
  downloadAll: jest.fn(),
  MainBundlePath: '/main/bundle/path',
  CachesDirectoryPath: '/caches/directory/path',
  DocumentDirectoryPath: '/documents/directory/path',
  ExternalDirectoryPath: '/external/directory/path',
  ExternalStorageDirectoryPath: '/external/storage/directory/path',
  TemporaryDirectoryPath: '/temporary/directory/path',
  LibraryDirectoryPath: '/library/directory/path',
  PicturesDirectoryPath: '/pictures/directory/path',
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

// Mock Platform
jest.mock('react-native/Libraries/Utilities/Platform', () => ({
  OS: 'web',
  select: jest.fn(obj => obj.web || obj.default),
}));

// Mock react-native UIManager for navigation stack
import { NativeModules } from 'react-native';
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

// Mock @react-navigation/native useTheme
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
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
    onAuthStateChanged: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
    createUserWithEmailAndPassword: jest.fn(),
    sendPasswordResetEmail: jest.fn(),
    signOut: jest.fn(),
  })),
  signInWithEmailAndPassword: jest.fn(),
  createUserWithEmailAndPassword: jest.fn(),
  sendPasswordResetEmail: jest.fn(),
  signOut: jest.fn(),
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
} catch (e) {
  // ignore if react-native is not available
}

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