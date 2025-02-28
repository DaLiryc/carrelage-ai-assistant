import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MinimalHomeScreen from './src/screens/MinimalHomeScreen';
import { SafeRender } from './src/components/shared/SafeRender';

// Create a simple stack navigator with just the home screen
const Stack = createStackNavigator();

const MinimalAppContent = () => {
  console.log('[MinimalAppWithSafeRender] Content initializing');
  
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={MinimalHomeScreen}
          options={{ title: 'Safe Render App' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const MinimalAppWithSafeRender = () => {
  console.log('[MinimalAppWithSafeRender] Wrapper initializing');
  
  return (
    <SafeRender componentName="MinimalAppWithSafeRender">
      <MinimalAppContent />
    </SafeRender>
  );
};

export default MinimalAppWithSafeRender; 