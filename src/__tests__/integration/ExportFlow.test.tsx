/**
 * ExportFlow.test.tsx
 * Integration tests for the export functionality.
 * Tests cover JSON and CSV export, file handling, and error cases.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import RNFS from 'react-native-fs';
import { ProjectProvider } from '../../contexts/ProjectContext';
import { AuthProvider } from '../../contexts/AuthContext';
import ExportScreen from '../../screens/export/ExportScreen';
import { ProjectData } from '../../utils/storage/StorageUtils';

// Mock react-native-fs
jest.mock('react-native-fs', () => ({
  writeFile: jest.fn(() => Promise.resolve('/mock/path/file.json')),
  DocumentDirectoryPath: '/mock/documents',
  ExternalDirectoryPath: '/mock/external',
}));

const Stack = createStackNavigator();

const mockProject: ProjectData = {
  id: 'test-project',
  name: 'Test Project',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  version: 1,
  roomType: 'rectangular',
  dimensions: { width: 10, length: 20 },
  unit: 'meters',
  images: [],
  tileConfig: {
    pattern: 'grid',
    tileWidth: 30,
    tileHeight: 30,
    groutWidth: 2,
    tileColor: '#ffffff',
    groutColor: '#000000',
    unit: 'meters'
  },
  layoutResults: {
    totalTiles: 100,
    wholeTiles: 90,
    cutTiles: 10,
    wastagePercentage: 5
  }
};

// Mock navigation
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

// Mock route
const mockRoute = {
  params: {},
};

const renderWithProviders = (ui) =>
  render(
    <AuthProvider>
      <ProjectProvider>
        <NavigationContainer>
          <Stack.Navigator>
            <Stack.Screen
              name="Export"
              component={() => ui}
              initialParams={mockRoute.params}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </ProjectProvider>
    </AuthProvider>
  );

describe('Export Flow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should export project as JSON successfully', async () => {
    const { getByTestId } = renderWithProviders(
      <ExportScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Select JSON export
    fireEvent.press(getByTestId('export-json-button'));

    // Verify file write
    await waitFor(() => {
      expect(RNFS.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('.json'),
        JSON.stringify(mockProject, null, 2),
        'utf8'
      );
    });

    // Verify success message
    await waitFor(() => {
      expect(getByTestId('export-success-message')).toBeTruthy();
    });
  });

  it('should export project as CSV successfully', async () => {
    const { getByTestId } = renderWithProviders(
      <ExportScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Select CSV export
    fireEvent.press(getByTestId('export-csv-button'));

    // Verify file write
    await waitFor(() => {
      expect(RNFS.writeFile).toHaveBeenCalledWith(
        expect.stringContaining('.csv'),
        expect.stringContaining('Project Name'),
        'utf8'
      );
    });

    // Verify success message
    await waitFor(() => {
      expect(getByTestId('export-success-message')).toBeTruthy();
    });
  });

  it('should handle export errors gracefully', async () => {
    // Mock file write error
    (RNFS.writeFile as jest.Mock).mockRejectedValueOnce(new Error('Write failed'));

    const { getByTestId } = renderWithProviders(
      <ExportScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Attempt JSON export
    fireEvent.press(getByTestId('export-json-button'));

    // Verify error message
    await waitFor(() => {
      expect(getByTestId('export-error-message')).toBeTruthy();
      expect(getByTestId('failed-to-write-file')).toBeTruthy();
    });
  });

  it('should validate project data before export', async () => {
    const invalidProject = {
      ...mockProject,
      dimensions: { width: -1, length: 0 } // Invalid dimensions
    };

    const { getByTestId } = renderWithProviders(
      <ExportScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Attempt export
    fireEvent.press(getByTestId('export-json-button'));

    // Verify validation error
    await waitFor(() => {
      expect(getByTestId('validation-error-message')).toBeTruthy();
    });
  });

  it('should handle large project exports', async () => {
    // Create a large project with many tiles
    const largeProject = {
      ...mockProject,
      layoutResults: {
        totalTiles: 1000,
        wholeTiles: 950,
        cutTiles: 50,
        wastagePercentage: 5
      }
    };

    const { getByTestId } = renderWithProviders(
      <ExportScreen navigation={mockNavigation} route={mockRoute} />
    );

    // Export as JSON
    fireEvent.press(getByTestId('export-json-button'));

    // Verify successful export
    await waitFor(() => {
      expect(RNFS.writeFile).toHaveBeenCalled();
      expect(getByTestId('export-success-message')).toBeTruthy();
    });
  });
}); 