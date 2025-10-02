import React, { ReactNode } from 'react';
import { render as rtlRender, fireEvent } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import mockTheme from '../../utils/__mocks__/theme';

// Mock modules
jest.mock('../../utils/theme', () => ({
  __esModule: true,
  default: mockTheme,
}));

// Mock custom components
jest.mock('../../components/shared/Button', () => {
  return {
    __esModule: true,
    default: ({ title, onPress, testID }: any) => (
      <button onClick={onPress} data-testid={testID}>
        {title}
      </button>
    ),
  };
});

jest.mock('../../components/shared/Card', () => {
  return {
    __esModule: true,
    default: ({ children, style }: any) => (
      <div style={style}>{children}</div>
    ),
  };
});

jest.mock('../../components/shared/TextInput', () => {
  return {
    __esModule: true,
    default: ({ value, onChangeText, placeholder, error }: any) => (
      <input
        value={value}
        onChange={(e) => onChangeText(e.target.value)}
        placeholder={placeholder}
        data-testid="project-name-input"
      />
    ),
  };
});

jest.mock('../../components/shared/Modal', () => {
  return {
    __esModule: true,
    default: ({ visible, children, testID }: any) => (
      visible ? <div data-testid={testID || 'new-project-modal'}>{children}</div> : null
    ),
  };
});

jest.mock('../../components/shared/ModalHeader', () => {
  return {
    __esModule: true,
    default: ({ title, onClose }: any) => (
      <div>
        <h2>{title}</h2>
        <button onClick={onClose}>Close</button>
      </div>
    ),
  };
});

jest.mock('../../utils/Logger', () => ({
  useLogger: () => ({
    log: jest.fn(),
    debug: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  }),
}));

jest.mock('react-native-paper', () => {
  const actual = jest.requireActual('react-native-paper');
  return {
    ...actual,
    useTheme: () => mockTheme,
  };
});

// Mock SafeAreaProvider
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }: { children: ReactNode }) => children,
  SafeAreaView: ({ children }: { children: ReactNode }) => children,
  useSafeAreaInsets: () => ({
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  }),
}));

// Mock the navigation hook
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => {
  const actualNav = jest.requireActual('@react-navigation/native');
  return {
    ...actualNav,
    useNavigation: () => ({
      navigate: mockNavigate,
    }),
  };
});

// Mock react-native components
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  return {
    ...RN,
    View: ({ children, style, testID }: any) => (
      <div data-testid={testID} style={style}>{children}</div>
    ),
    Text: ({ children, style }: any) => (
      <span style={style}>{children}</span>
    ),
    TouchableOpacity: ({ children, onPress, style, testID, disabled }: any) => (
      <button
        onClick={onPress}
        style={style}
        data-testid={testID}
        disabled={disabled}
      >
        {children}
      </button>
    ),
    StyleSheet: {
      create: (styles: any) => styles,
    },
  };
});

// Import HomeScreen after all mocks are set up
import HomeScreen from '../HomeScreen';

// Custom render function
const render = (ui: React.ReactElement) => {
  const Wrapper = ({ children }: { children: ReactNode }) => (
    <NavigationContainer>
      <PaperProvider theme={mockTheme}>
        {children}
      </PaperProvider>
    </NavigationContainer>
  );
  return rtlRender(ui, { wrapper: Wrapper });
};

describe('HomeScreen', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders correctly', () => {
    const { getByText } = render(<HomeScreen />);

    expect(getByText('Carrelage AI Assistant')).toBeTruthy();
    expect(getByText('Projects')).toBeTruthy();
    expect(getByText('Help')).toBeTruthy();
  });

  it('navigates to ProjectsList when Projects button is pressed', () => {
    const { getByText } = render(<HomeScreen />);

    fireEvent.press(getByText('Projects'));
    expect(mockNavigate).toHaveBeenCalledWith('ProjectsList');
  });

  it('navigates to Help when Help button is pressed', () => {
    const { getByText } = render(<HomeScreen />);

    fireEvent.press(getByText('Help'));
    expect(mockNavigate).toHaveBeenCalledWith('Help');
  });

  it('shows modal when New Project button is pressed', () => {
    const { getByText, queryByTestId } = render(<HomeScreen />);

    expect(queryByTestId('new-project-modal')).not.toBeTruthy();
    fireEvent.press(getByText('New Project'));
    expect(queryByTestId('new-project-modal')).toBeTruthy();
  });

  it('validates project name before creation', () => {
    const { getByText, getByPlaceholderText, queryByText } = render(<HomeScreen />);

    fireEvent.press(getByText('New Project'));
    fireEvent.press(getByText('Create'));
    expect(queryByText('Project name is required')).toBeTruthy();

    const input = getByPlaceholderText('Enter project name');
    fireEvent.changeText(input, 'Test Project');
    fireEvent.press(getByText('Create'));
    expect(mockNavigate).toHaveBeenCalledWith('Measurement', { projectName: 'Test Project' });
  });
}); 