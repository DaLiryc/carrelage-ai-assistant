/**
 * ProjectFlow.test.tsx
 * Integration tests for the complete project creation and management flow.
 * Tests cover the entire user journey from project creation to export.
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProjectProvider } from '../../contexts/ProjectContext';
import { AuthProvider } from '../../contexts/AuthContext';
import HomeScreen from '../../screens/HomeScreen';
import ProjectScreen from '../../screens/ProjectScreen';
import RoomTypeScreen from '../../screens/RoomTypeScreen';
import RoomDimensionsScreen from '../../screens/RoomDimensionsScreen';
import TileConfigScreen from '../../screens/TileConfigScreen';
import ExportScreen from '../../screens/ExportScreen';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  clear: jest.fn(() => Promise.resolve()),
}));

// Mock react-native-fs for file operations
jest.mock('react-native-fs', () => ({
  writeFile: jest.fn(() => Promise.resolve('/mock/path/file.json')),
  DocumentDirectoryPath: '/mock/documents',
  ExternalDirectoryPath: '/mock/external',
}));

const Stack = createStackNavigator();

const renderWithNavigation = () => {
  return render(
    <NavigationContainer>
      <AuthProvider>
        <ProjectProvider>
          <Stack.Navigator>
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Project" component={ProjectScreen} />
            <Stack.Screen name="RoomType" component={RoomTypeScreen} />
            <Stack.Screen name="RoomDimensions" component={RoomDimensionsScreen} />
            <Stack.Screen name="TileConfig" component={TileConfigScreen} />
            <Stack.Screen name="Export" component={ExportScreen} />
          </Stack.Navigator>
        </ProjectProvider>
      </AuthProvider>
    </NavigationContainer>
  );
};

const renderWithProviders = (ui) =>
  render(
    <AuthProvider>
      <ProjectProvider>
        {ui}
      </ProjectProvider>
    </AuthProvider>
  );

describe('Project Flow Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should complete the full project creation flow', async () => {
    const { getByText, getByTestId } = renderWithNavigation();

    // Start new project
    fireEvent.press(getByText('New Project'));

    // Select room type
    await waitFor(() => {
      expect(getByText('Select Room Type')).toBeTruthy();
    });
    fireEvent.press(getByText('Rectangular'));

    // Enter room dimensions
    await waitFor(() => {
      expect(getByText('Enter Room Dimensions')).toBeTruthy();
    });
    const widthInput = getByTestId('width-input');
    const lengthInput = getByTestId('length-input');
    fireEvent.changeText(widthInput, '10');
    fireEvent.changeText(lengthInput, '15');
    fireEvent.press(getByText('Next'));

    // Configure tile settings
    await waitFor(() => {
      expect(getByText('Configure Tile Settings')).toBeTruthy();
    });
    const tileWidthInput = getByTestId('tile-width-input');
    const tileHeightInput = getByTestId('tile-height-input');
    fireEvent.changeText(tileWidthInput, '30');
    fireEvent.changeText(tileHeightInput, '30');
    fireEvent.press(getByText('Next'));

    // Verify project details
    await waitFor(() => {
      expect(getByText('Project Details')).toBeTruthy();
    });
    expect(getByText('Room Type: Rectangular')).toBeTruthy();
    expect(getByText('Dimensions: 10m x 15m')).toBeTruthy();

    // Export project
    fireEvent.press(getByText('Export'));
    await waitFor(() => {
      expect(getByText('Export Options')).toBeTruthy();
    });
    fireEvent.press(getByText('Export as JSON'));

    // Verify export success
    await waitFor(() => {
      expect(getByText('Export Successful')).toBeTruthy();
    });
  });

  it('should handle project loading and editing', async () => {
    // Mock existing project data
    const mockProject = {
      id: 'test-project',
      name: 'Test Project',
      roomType: 'rectangular',
      dimensions: { width: 10, length: 15 },
      tileConfig: {
        pattern: 'grid',
        tileWidth: 30,
        tileHeight: 30,
        groutWidth: 2,
      },
    };

    (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
      JSON.stringify([mockProject])
    );

    const { getByText, getByTestId } = renderWithNavigation();

    // Load existing project
    await waitFor(() => {
      expect(getByText('Test Project')).toBeTruthy();
    });
    fireEvent.press(getByText('Test Project'));

    // Edit project
    await waitFor(() => {
      expect(getByText('Edit Project')).toBeTruthy();
    });
    fireEvent.press(getByText('Edit Project'));

    // Modify dimensions
    const widthInput = getByTestId('width-input');
    fireEvent.changeText(widthInput, '12');
    fireEvent.press(getByText('Save'));

    // Verify changes
    await waitFor(() => {
      expect(getByText('Dimensions: 12m x 15m')).toBeTruthy();
    });
  });

  it('should handle error cases gracefully', async () => {
    const { getByText, getByTestId } = renderWithNavigation();

    // Start new project
    fireEvent.press(getByText('New Project'));

    // Try to proceed without entering dimensions
    await waitFor(() => {
      expect(getByText('Enter Room Dimensions')).toBeTruthy();
    });
    fireEvent.press(getByText('Next'));

    // Verify error message
    await waitFor(() => {
      expect(getByText('Please enter valid dimensions')).toBeTruthy();
    });

    // Enter invalid dimensions
    const widthInput = getByTestId('width-input');
    const lengthInput = getByTestId('length-input');
    fireEvent.changeText(widthInput, '-1');
    fireEvent.changeText(lengthInput, '0');
    fireEvent.press(getByText('Next'));

    // Verify error message for invalid dimensions
    await waitFor(() => {
      expect(getByText('Dimensions must be greater than 0')).toBeTruthy();
    });
  });
}); 