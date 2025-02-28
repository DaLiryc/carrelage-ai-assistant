# Carrelage AI Assistant - Developer Guide

This document provides information for developers working on the Carrelage AI Assistant project. It includes details about the project structure, coding conventions, and development workflow.

## Project Structure

The project follows a modular architecture with the following structure:

```
src/
├── components/         # Reusable UI components
│   ├── camera/         # Camera-related components for measurements
│   └── measurement/    # Room measurement components
├── screens/            # App screens
│   ├── configuration/  # Tile configuration screens
│   ├── export/         # Export and sharing screens
│   ├── measurement/    # Room measurement screens
│   │   ├── RoomTypeScreen.tsx        # Room type selection screen
│   │   ├── RectangularRoomScreen.tsx # Rectangular room measurement
│   │   ├── IrregularRoomScreen.tsx   # Irregular room measurement
│   │   └── MeasurementScreen.tsx     # Main measurement screen
│   └── preview/        # Layout preview and cutting guide screens
├── Navigation.tsx      # Navigation configuration
├── types/              # TypeScript type definitions
└── utils/              # Utility functions and helpers
    ├── calculations/   # Layout optimization and material calculation
    ├── export/         # Export utilities
    └── storage/        # Project storage and persistence
```

### Key Files and Directories

- **App.tsx**: Main application component
- **src/Navigation.tsx**: Navigation configuration and type definitions
- **src/types/index.ts**: Core type definitions for the application
- **src/utils/calculations/LayoutOptimizer.ts**: Logic for tile layout optimization
- **src/utils/calculations/MaterialCalculator.ts**: Material estimation calculations
- **src/screens/**: Screen components for different parts of the application

## Recent Optimizations

The codebase has been optimized with the following improvements:

1. **Navigation Structure**: 
   - Centralized navigation configuration in `Navigation.tsx`
   - Improved type definitions for navigation props
   - Fixed navigation-related issues in tests

2. **Component Architecture**:
   - Enhanced component structure with clear separation of concerns
   - Added new screen components for different room types
   - Improved component reusability

3. **Testing Framework**:
   - Fixed "Invalid hook call" errors in tests
   - Improved mocking of navigation and hooks
   - Enhanced test coverage

4. **Type Safety**:
   - Improved TypeScript type definitions throughout the codebase
   - Eliminated type errors and improved type checking

5. **Code Reusability**:
   - Enhanced reusable components and utility functions
   - Improved code organization and structure

## Development Workflow

### Setting Up the Development Environment

1. Follow the setup instructions in `INSTRUCTIONS.md`
2. Install additional development tools:
   ```bash
   npm install --global react-devtools
   ```

### Development Process

1. **Feature Development**:
   - Create a feature branch: `git checkout -b feature/feature-name`
   - Implement the feature
   - Write tests
   - Submit a pull request

2. **Bug Fixes**:
   - Create a bug fix branch: `git checkout -b fix/bug-name`
   - Fix the bug
   - Add tests to prevent regression
   - Submit a pull request

3. **Code Reviews**:
   - All code changes should be reviewed before merging
   - Use pull requests for code reviews
   - Ensure tests pass before merging

### Testing

The project uses Jest for testing. Run tests using:

```bash
npm test
```

To run specific tests:

```bash
npm test -- -t "test name pattern"
```

To generate a coverage report:

```bash
npm test -- --coverage
```

#### Testing Coverage

The testing suite covers the following areas:

1. **Utility Functions**: 
   - MeasurementUtils: Room area/perimeter calculations, unit conversions, basic layout math
   - MaterialCalculator: Material estimation for different patterns and room types
   - LayoutOptimizer: Tile layout algorithms for different patterns and room shapes

2. **Component Testing**:
   - Basic rendering tests for UI components
   - Interaction tests for forms and inputs
   - State handling in complex components

3. **Integration Testing**:
   - Navigation flows
   - Data persistence
   - End-to-end feature tests

#### Writing Tests

When writing new tests, follow these guidelines:

1. **Test Structure**:
   - Group related tests using `describe` blocks
   - Write clear test descriptions that explain what's being tested
   - Use `beforeEach` for common setup
   - Create helper functions for repeated test operations

2. **Testing Utilities**:
   - Test edge cases (zero values, negative inputs, etc.)
   - Verify calculation accuracy with known results
   - Test all code paths including error handling

3. **Testing Components**:
   - Test both rendering and behavior
   - Mock dependencies and external services
   - Simulate user interactions

#### Testing Components with Navigation

When testing components that use navigation, follow these best practices:

1. **Mock the Navigation Container**:
   ```typescript
   const MockNavigationContainer = ({ children }: { children: React.ReactNode }) => <>{children}</>;
   ```

2. **Create a mock navigation object**:
   ```typescript
   const mockNavigation = {
     navigate: jest.fn(),
     goBack: jest.fn(),
     // Add other required navigation methods
   } as unknown as StackNavigationProp<RootStackParamList, 'ScreenName'>;
   ```

3. **Render components with the mock navigation**:
   ```typescript
   render(
     <MockNavigationContainer>
       <YourComponent navigation={mockNavigation} />
     </MockNavigationContainer>
   );
   ```

4. **Test navigation actions**:
   ```typescript
   fireEvent.press(getByText('Button Text'));
   expect(mockNavigation.navigate).toHaveBeenCalledWith('TargetScreen');
   ```

#### Testing Utility Functions

For utility functions, focus on:

1. **Input Validation**: Test how functions handle invalid or edge-case inputs
2. **Calculation Accuracy**: Verify calculations with pre-computed expected values
3. **Performance**: For complex algorithms, add basic performance tests

Example for testing calculation utilities:

```typescript
import { calculateRectangularArea } from '../utils/calculations/MeasurementUtils';

describe('MeasurementUtils', () => {
  describe('calculateRectangularArea', () => {
    it('should calculate the area of a rectangular room correctly', () => {
      expect(calculateRectangularArea(5, 10)).toBe(50);
      expect(calculateRectangularArea(3.5, 7.25)).toBeCloseTo(25.375);
      expect(calculateRectangularArea(0, 10)).toBe(0); // Edge case
    });
  });
});
```

### Debugging

#### React Native Debugging

1. **React DevTools**:
   ```bash
   react-devtools
   ```

2. **In-App Developer Menu**:
   - Android: Shake the device or press `Cmd+M` in the emulator
   - iOS: Shake the device or press `Cmd+D` in the simulator

3. **Remote Debugging**:
   - Enable "Debug JS Remotely" from the developer menu
   - A Chrome tab will open at http://localhost:8081/debugger-ui/

#### Web Debugging

1. Use Chrome DevTools when running the web version
2. Enable source maps in webpack config for better debugging

## Coding Guidelines

### TypeScript Best Practices

1. **Type Everything**:
   - Define explicit return types for functions
   - Use interfaces for complex objects
   - Avoid using `any` type

2. **Use TypeScript Features**:
   - Use enums for fixed sets of values
   - Use union types for variables that can be multiple types
   - Use optional properties and parameters with the `?` operator

### React Native Best Practices

1. **Component Structure**:
   - Functional components with hooks
   - Props interface at the top of the file
   - Styles at the bottom of the file

2. **Styling**:
   - Use StyleSheet.create for better performance
   - Follow a consistent naming convention
   - Group related styles together

3. **Performance**:
   - Use React.memo for pure components
   - Use useCallback for event handlers
   - Avoid unnecessary re-renders

### Code Formatting

- The project uses ESLint and Prettier for code formatting
- Format code before committing:
  ```bash
  npm run lint
  ```

## Building for Different Platforms

### Scripts

The project includes several scripts to streamline development:

- **run-android.sh**: Run the app on Android
- **run-ios.sh**: Run the app on iOS
- **run-web.sh**: Run the app on web
- **build.sh**: Build the app for different platforms
- **clean.sh**: Clean build artifacts and caches

### Cleaning the Project

To clean the project and remove build artifacts:

```bash
# Standard clean (removes build artifacts but keeps node_modules)
./clean.sh

# Deep clean (removes build artifacts and node_modules)
./clean.sh --deep
```

The clean script helps maintain a clean development environment and can resolve many common build issues.

### Building for Production

See `INSTRUCTIONS.md` for detailed instructions on building for production.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Ensure tests pass
5. Submit a pull request

## Troubleshooting

### Common Issues

1. **Metro Bundler Issues**:
   - Clear the cache: `npx react-native start --reset-cache`

2. **Build Failures**:
   - Check that all dependencies are installed: `npm install`
   - Check platform-specific setup

3. **Type Errors**:
   - Make sure TypeScript definitions are up to date
   - Run `npm run tsc` to check for type errors

4. **Navigation Issues**:
   - Check that screen names match in the navigation configuration
   - Verify that navigation props are correctly typed
   - Ensure navigation mocks are properly set up in tests

## Additional Resources

- [React Native Documentation](https://reactnative.dev/docs/getting-started)
- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [React Navigation Documentation](https://reactnavigation.org/docs/getting-started)
- [React Native SVG Documentation](https://github.com/react-native-svg/react-native-svg)

## License

This project is licensed under the MIT License - see the LICENSE file for details. 