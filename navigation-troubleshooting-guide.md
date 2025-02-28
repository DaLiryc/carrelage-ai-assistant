# React Navigation Troubleshooting Guide

## Common Causes for Invisible Screens in React Navigation

When screens don't appear in React Navigation, especially in web environments, there are several possible root causes. This guide outlines the most common issues and their solutions.

### 1. Container Styling Issues

**Problem:** The most common reason for invisible screens is incorrect container styling. React Native Web requires explicit dimensions.

**Solutions:**
- Ensure the Stack.Navigator is wrapped in a View with explicit dimensions:
  ```jsx
  <View style={{ 
    position: 'absolute',
    top: 0, 
    left: 0, 
    right: 0, 
    bottom: 0,
    backgroundColor: '#ffffff'
  }}>
    <Stack.Navigator>
      {/* Screens here */}
    </Stack.Navigator>
  </View>
  ```
- If using flex layout, ensure all parent containers have `flex: 1` all the way up the component tree
- Add `overflow: 'hidden'` to prevent content overflow issues

### 2. Missing Navigation Container

**Problem:** Stack.Navigator must be a child of NavigationContainer.

**Solution:**
```jsx
import { NavigationContainer } from '@react-navigation/native';

// Correct:
<NavigationContainer>
  <Stack.Navigator>
    {/* Screens */}
  </Stack.Navigator>
</NavigationContainer>
```

### 3. Component Declaration Issues

**Problem:** Screen components defined inside render functions cause identity issues.

**Solution:**
- Define screen components outside of the main render function
- Use React.memo for components that don't need frequent re-renders
- Ensure proper prop typing

### 4. Z-Index and Layer Issues

**Problem:** Other components may be rendering on top of the navigation stack.

**Solutions:**
- Check z-index values in your styles
- Use React DevTools to inspect the component hierarchy
- Add `zIndex: 1` to the navigation container

### 5. Initialization Timing Issues

**Problem:** Navigation may not be fully initialized before rendering.

**Solution:**
- Use the `onReady` callback to confirm initialization:
  ```jsx
  <NavigationContainer
    onReady={() => console.log('Navigation is ready')}
    onStateChange={(state) => console.log('Navigation state:', state)}
  >
  ```
- Add a loading state until navigation is ready

### 6. Gesture Handler Issues

**Problem:** React Native Gesture Handler may not be properly initialized.

**Solution:**
```jsx
// In your entry file (index.js or App.js):
import 'react-native-gesture-handler';

// Ensure this import is at the top of the file
```

### 7. Screen Options Issues

**Problem:** Incorrect screen options may hide content.

**Solution:**
- Check `headerShown`, `cardStyle`, and other options
- Try simplified screen options first:
  ```jsx
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: '#fff' }
    }}
  >
  ```

### 8. React Native Web Compatibility

**Problem:** Some React Navigation features have limited web support.

**Solutions:**
- Check React Navigation docs for web limitations
- Implement web-specific fallbacks for unsupported features
- Use polyfills where necessary

### 9. Version Incompatibilities

**Problem:** Mismatched versions between React Navigation packages.

**Solution:**
- Ensure all @react-navigation/* packages are the same version
- Check compatibility with React and React Native versions

### 10. Debugging Techniques

When troubleshooting invisible screens:

1. **Add Visual Indicators:**
   ```jsx
   <View style={{position: 'absolute', top: 10, left: 10, backgroundColor: 'red', padding: 5}}>
     <Text style={{color: 'white'}}>Debug Marker</Text>
   </View>
   ```

2. **Console Log Navigation State:**
   ```jsx
   <NavigationContainer
     onStateChange={(state) => console.log('Nav state:', JSON.stringify(state))}
   >
   ```

3. **Implement Fallback Navigation:**
   - Create a direct DOM manipulation approach as a backup
   - Add buttons to toggle between navigation methods

4. **Check for Errors:**
   - Wrap navigation in error boundaries
   - Monitor console for warnings and errors

5. **Simplified Test Case:**
   - Create a minimal navigation example to isolate the issue
   - Incrementally add complexity

## Fallback Strategy

When React Navigation won't cooperate, implement a backup plan:

1. **Direct DOM Manipulation:** For web platforms, implement a fallback using direct DOM manipulation
2. **Feature Flags:** Add a toggle to switch between navigation methods
3. **Progressive Enhancement:** Build core functionality with simpler navigation first

## Performance Considerations

To improve navigation performance:

1. **Lazy Loading:** Use lazy loading for screens not immediately needed
2. **Memoization:** Use React.memo for screen components
3. **Avoid Recreating Navigation Objects:** Define navigator outside of render functions 