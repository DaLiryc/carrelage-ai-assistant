# Testing Guide for Tile Cutting Guide App

This document outlines the testing strategy and provides instructions for running tests in the Tile Cutting Guide app.

## Testing Strategy

The app uses a comprehensive testing approach with three main types of tests:

1. **Unit Tests**
   - Test individual components and functions in isolation
   - Located in `src/__tests__/unit/`
   - Focus on testing specific functionality and edge cases

2. **Integration Tests**
   - Test interactions between components and features
   - Located in `src/__tests__/integration/`
   - Cover complete user flows and feature integration

3. **End-to-End Tests**
   - Test complete user journeys
   - Located in `src/__tests__/e2e/`
   - Verify the app works as expected from a user's perspective

## Test Structure

```
src/
  __tests__/
    unit/           # Unit tests
    integration/    # Integration tests
    e2e/           # End-to-end tests
    __mocks__/     # Mock files
```

## Running Tests

### Prerequisites

1. Install dependencies:
   ```bash
   npm install
   ```

2. Ensure you have the correct Node.js version (v14 or later)

### Available Test Commands

1. Run all tests:
   ```bash
   npm test
   ```

2. Run tests in watch mode:
   ```bash
   npm run test:watch
   ```

3. Run tests with coverage report:
   ```bash
   npm run test:coverage
   ```

4. Run only integration tests:
   ```bash
   npm run test:integration
   ```

5. Run only unit tests:
   ```bash
   npm run test:unit
   ```

## Test Coverage

The project maintains a minimum test coverage threshold of 80% for:
- Branches
- Functions
- Lines
- Statements

Coverage reports are generated when running `npm run test:coverage` and can be found in the `coverage/` directory.

## Writing Tests

### Unit Tests

Unit tests should:
- Test one specific piece of functionality
- Be independent of other tests
- Use mocks for external dependencies
- Follow the Arrange-Act-Assert pattern

Example:
```typescript
describe('calculateArea', () => {
  it('should calculate area correctly', () => {
    // Arrange
    const width = 10;
    const length = 20;

    // Act
    const area = calculateArea(width, length);

    // Assert
    expect(area).toBe(200);
  });
});
```

### Integration Tests

Integration tests should:
- Test interactions between components
- Cover complete user flows
- Use realistic test data
- Mock external services

Example:
```typescript
describe('Project Creation Flow', () => {
  it('should create a new project', async () => {
    // Navigate through the project creation flow
    // Verify each step works correctly
    // Check the final result
  });
});
```

### End-to-End Tests

E2E tests should:
- Test complete user journeys
- Use real or mocked data
- Verify the app works as expected
- Test error handling and edge cases

## Best Practices

1. **Test Organization**
   - Group related tests using `describe` blocks
   - Use clear, descriptive test names
   - Follow a consistent naming convention

2. **Test Data**
   - Use realistic test data
   - Create reusable test fixtures
   - Clean up test data after tests

3. **Mocking**
   - Mock external dependencies
   - Use mock data for API calls
   - Mock navigation and routing

4. **Error Handling**
   - Test error cases
   - Verify error messages
   - Test edge cases

5. **Performance**
   - Keep tests fast and focused
   - Avoid unnecessary setup
   - Use appropriate test types

## Continuous Integration

Tests are automatically run:
- On every pull request
- Before merging to main branch
- During the build process

## Troubleshooting

Common issues and solutions:

1. **Tests failing after dependency updates**
   - Clear Jest cache: `jest --clearCache`
   - Update test mocks if needed

2. **Slow test execution**
   - Run specific test files
   - Use `--runInBand` for sequential execution
   - Check for unnecessary setup/teardown

3. **Mock issues**
   - Verify mock implementations
   - Check mock reset in `beforeEach`
   - Update mocks for new dependencies

## Additional Resources

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [React Native Testing Library](https://callstack.github.io/react-native-testing-library/)
- [Testing Library Cheatsheet](https://testing-library.com/docs/react-testing-library/cheatsheet) 