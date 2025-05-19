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

const Stack = createStackNavigator();

// Mock navigation
const mockNavigation = {
  navigate: jest.fn(),
  goBack: jest.fn(),
};

// Mock route
const mockRoute = {
  params: {},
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
      <RoomTypeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    expect(getByText('Select Room Type')).toBeTruthy();
    expect(getByText('Rectangular Room')).toBeTruthy();
    expect(getByText('Custom Shape Room')).toBeTruthy();
  });

  it('navigates to the correct screen when buttons are pressed', () => {
    const { getByText } = renderWithProviders(
      <RoomTypeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    fireEvent.press(getByText('Rectangular Room'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('RoomDimensions');
    
    fireEvent.press(getByText('Custom Shape Room'));
    expect(mockNavigation.navigate).toHaveBeenCalledWith('CustomShape');
  });

  it('has two room type buttons', () => {
    const { getAllByRole } = renderWithProviders(
      <RoomTypeScreen navigation={mockNavigation} route={mockRoute} />
    );
    
    const buttons = getAllByRole('button');
    expect(buttons).toHaveLength(2);
  });
}); 