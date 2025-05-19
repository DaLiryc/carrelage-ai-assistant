/**
 * RoomTypeScreen.test.tsx
 * Test suite for the RoomTypeScreen component.
 */
import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import RoomTypeScreen from '../RoomTypeScreen';
import { ProjectProvider } from '../../../contexts/ProjectContext';
import { RoomTypeScreenNavigationProp } from '../../../types/navigation';

const Stack = createStackNavigator();

// Mock navigation
const mockNavigation: Partial<RoomTypeScreenNavigationProp> = {
  navigate: jest.fn(),
  goBack: jest.fn(),
  dispatch: jest.fn(),
  reset: jest.fn(),
  isFocused: jest.fn(() => true),
  canGoBack: jest.fn(() => true),
  getParent: jest.fn(),
  getState: jest.fn(),
  setParams: jest.fn(),
  addListener: jest.fn(),
  removeListener: jest.fn(),
  getId: jest.fn(),
  setOptions: jest.fn(),
  replace: jest.fn(),
  push: jest.fn(),
  pop: jest.fn(),
  popToTop: jest.fn(),
};

// Mock route
const mockRoute = {
  params: {
    projectId: 'test-project-id',
  },
};

const renderWithProviders = (ui) => {
  return render(
    <NavigationContainer>
      <ProjectProvider>
        <Stack.Navigator>
          <Stack.Screen
            name="RoomType"
            component={() => ui}
            initialParams={mockRoute.params}
          />
        </Stack.Navigator>
      </ProjectProvider>
    </NavigationContainer>
  );
};

describe('RoomTypeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the title and buttons correctly', () => {
    const { getByText } = renderWithProviders(
      <RoomTypeScreen navigation={mockNavigation as RoomTypeScreenNavigationProp} route={mockRoute} />
    );
    
    expect(getByText('Select Room Type')).toBeTruthy();
    expect(getByText('Rectangular Room')).toBeTruthy();
    expect(getByText('Custom Shape Room')).toBeTruthy();
  });

  it('navigates to the correct screen when buttons are pressed', () => {
    const { getByTestId } = renderWithProviders(
      <RoomTypeScreen navigation={mockNavigation as RoomTypeScreenNavigationProp} route={mockRoute} />
    );
    
    fireEvent.press(getByTestId('rectangular-room-button'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('RoomDimensions', {
      projectId: 'test-project-id',
      roomId: 'new',
    });
    
    fireEvent.press(getByTestId('custom-shape-room-button'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('CustomShape', {
      projectId: 'test-project-id',
    });
  });

  it('has two room type buttons', () => {
    const { getAllByRole } = renderWithProviders(
      <RoomTypeScreen navigation={mockNavigation as RoomTypeScreenNavigationProp} route={mockRoute} />
    );
    
    const buttons = getAllByRole('button');
    expect(buttons).toHaveLength(2);
  });
}); 