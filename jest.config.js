/**
 * Jest configuration for the Tile Cutting Guide app.
 * Configures test environment, coverage, and module resolution.
 */
module.exports = {
  preset: 'react-native',
  // Move setup to after env so Jest globals (e.g., expect) are available
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-camera|react-native-fs|@react-navigation|@expo|expo-.*)/)'
  ],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  moduleNameMapper: {
    '^../types/project$': '<rootDir>/src/types/project.d.ts',
    '^../../types/project$': '<rootDir>/src/types/project.d.ts',
    '^../services/firebase/ProjectService$': '<rootDir>/src/services/firebase/ProjectService.ts',
  },
  testMatch: [
    '**/__tests__/**/*.test.[jt]s?(x)',
    '**/?(*.)+(spec|test).[jt]s?(x)'
  ],
  testPathIgnorePatterns: [
    '/node_modules/',
    '/android/',
    '/ios/'
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{ts,tsx}',
    '!src/**/*.test.{ts,tsx}',
    '!src/**/__tests__/**'
  ],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80
    }
  },
  moduleNameMapper: {
    '\\.(jpg|jpeg|png|gif|eot|otf|webp|svg|ttf|woff|woff2|mp4|webm|wav|mp3|m4a|aac|oga)$':
      '<rootDir>/__mocks__/fileMock.js',
    '\\.(css|less)$': '<rootDir>/__mocks__/styleMock.js',
    '^firebase/auth$': '<rootDir>/__mocks__/@firebase/auth.js',
    '^../types/project$': '<rootDir>/src/types/project.d.ts',
    '^../../types/project$': '<rootDir>/src/types/project.d.ts',
  },
  setupFilesAfterEnv: ['@testing-library/jest-native/extend-expect', '<rootDir>/jest.setup.js'],
  testEnvironment: 'jsdom',
  globals: {
    'ts-jest': {
      babelConfig: true
    }
  },
  transform: {
    '^.+\\.(js|jsx|ts|tsx)$': 'babel-jest'
  }
}; 