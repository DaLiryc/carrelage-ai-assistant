/**
 * RoomTypeScreen.test.tsx
 * Test suite for the RoomTypeScreen component.
 */
import React from 'react';
import { render, fireEvent } from '../../../utils/test-utils';
import RoomTypeScreen from '../RoomTypeScreen';
import { RoomTypeScreenNavigationProp } from '../../../types/navigation';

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

describe('RoomTypeScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders the title and buttons correctly', () => {
    const { getByText, getByTestId } = render(
      <RoomTypeScreen navigation={mockNavigation as RoomTypeScreenNavigationProp} route={mockRoute} />
    );
    
    expect(getByText('Select Room Type')).toBeTruthy();
    expect(getByTestId('rectangular-room-button')).toBeTruthy();
    expect(getByTestId('custom-shape-room-button')).toBeTruthy();
  });

  it('navigates to the correct screen when buttons are pressed', () => {
    const { getByTestId } = render(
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
    const { getAllByTestId } = render(
      <RoomTypeScreen navigation={mockNavigation as RoomTypeScreenNavigationProp} route={mockRoute} />
    );
    
    const buttons = getAllByTestId(/.*-room-button/);
    expect(buttons).toHaveLength(2);
  });
}); 