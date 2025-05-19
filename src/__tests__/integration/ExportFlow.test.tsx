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
import ExportScreen from '../../screens/ExportScreen';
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

const renderWithProviders = (ui) =>
  render(
    <AuthProvider>
      <ProjectProvider>
        {ui}
      </ProjectProvider>
    </AuthProvider>
  );

const renderWithNavigation = () => {
  return renderWithProviders(
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen 
          name="Export" 
          component={ExportScreen}
          initialParams={{ project: mockProject }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

describe('Export Flow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should export project as JSON successfully', async () => {
    const { getByText } = renderWithNavigation();

    // Select JSON export
    fireEvent.press(getByText('Export as JSON'));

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
      expect(getByText('Export Successful')).toBeTruthy();
    });
  });

  it('should export project as CSV successfully', async () => {
    const { getByText } = renderWithNavigation();

    // Select CSV export
    fireEvent.press(getByText('Export as CSV'));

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
      expect(getByText('Export Successful')).toBeTruthy();
    });
  });

  it('should handle export errors gracefully', async () => {
    // Mock file write error
    (RNFS.writeFile as jest.Mock).mockRejectedValueOnce(new Error('Write failed'));

    const { getByText } = renderWithNavigation();

    // Attempt JSON export
    fireEvent.press(getByText('Export as JSON'));

    // Verify error message
    await waitFor(() => {
      expect(getByText('Export Failed')).toBeTruthy();
      expect(getByText('Failed to write file')).toBeTruthy();
    });
  });

  it('should validate project data before export', async () => {
    const invalidProject = {
      ...mockProject,
      dimensions: { width: -1, length: 0 } // Invalid dimensions
    };

    const { getByText } = renderWithProviders(
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen 
            name="Export" 
            component={ExportScreen}
            initialParams={{ project: invalidProject }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );

    // Attempt export
    fireEvent.press(getByText('Export as JSON'));

    // Verify validation error
    await waitFor(() => {
      expect(getByText('Invalid Project Data')).toBeTruthy();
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

    const { getByText } = renderWithProviders(
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen 
            name="Export" 
            component={ExportScreen}
            initialParams={{ project: largeProject }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    );

    // Export as JSON
    fireEvent.press(getByText('Export as JSON'));

    // Verify successful export
    await waitFor(() => {
      expect(RNFS.writeFile).toHaveBeenCalled();
      expect(getByText('Export Successful')).toBeTruthy();
    });
  });
}); 