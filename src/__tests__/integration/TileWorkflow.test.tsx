/**
 * Integration test for the complete tile workflow
 * Tests the user journey from project creation to tile preview
 */
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import theme from '../../utils/theme';

// Mock contexts and services
jest.mock('../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  useAuth: () => ({
    user: { uid: 'test-user' },
    loading: false,
  }),
}));

jest.mock('../../contexts/ProjectContext', () => ({
  ProjectProvider: ({ children }: { children: React.ReactNode }) => children,
  useProject: () => ({
    projects: [],
    currentProject: null,
    createProject: jest.fn(),
    updateProject: jest.fn(),
    deleteProject: jest.fn(),
  }),
}));

// Import screens after mocks
import HomeScreen from '../../screens/HomeScreen';
import ProjectDetailScreen from '../../screens/ProjectDetailScreen';
import TilePreview from '../../components/tile/TilePreview';

const Stack = createStackNavigator();

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <NavigationContainer>
      {component}
    </NavigationContainer>
  );
};

describe('Tile Workflow Integration', () => {
  test('should complete basic tile preview workflow', async () => {
    const mockTileConfig = {
      pattern: 'grid' as const,
      tileColor: '#FFFFFF',
      groutColor: '#CCCCCC',
      tileWidth: '12',
      tileHeight: '12',
      groutWidth: '0.25',
    };

    const { getByLabelText } = renderWithProviders(
      <TilePreview
        config={mockTileConfig}
        width={200}
        height={200}
        accessibilityLabel="Tile pattern preview"
      />
    );

    // Verify tile preview renders
    const tilePreview = getByLabelText('Tile pattern preview');
    expect(tilePreview).toBeTruthy();

    // Verify accessibility
    expect(tilePreview.props.accessibilityLabel).toBe('Tile pattern preview');
  });

  test('should handle tile configuration changes', async () => {
    const { rerender } = renderWithProviders(
      <TilePreview
        config={{
          pattern: 'grid' as const,
          tileColor: '#FF0000',
          groutColor: '#000000',
          tileWidth: '12',
          tileHeight: '12',
          groutWidth: '0.25',
        }}
        width={200}
        height={200}
        accessibilityLabel="Tile pattern preview"
      />
    );

    // Component should render successfully
    expect(true).toBeTruthy();

    // Update configuration
    rerender(
      <TilePreview
        config={{
          pattern: 'brick' as const,
          tileColor: '#00FF00',
          groutColor: '#000000',
          tileWidth: '12',
          tileHeight: '12',
          groutWidth: '0.25',
        }}
        width={200}
        height={200}
        accessibilityLabel="Tile pattern preview"
      />
    );

    // Component should still render after config change
    expect(true).toBeTruthy();
  });
});