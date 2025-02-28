import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MinimalHomeScreen from './src/screens/MinimalHomeScreen';

// Create a simple stack navigator with just the home screen
const Stack = createStackNavigator();

const MinimalApp = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={MinimalHomeScreen}
          options={{ title: 'Minimal App' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default MinimalApp; 