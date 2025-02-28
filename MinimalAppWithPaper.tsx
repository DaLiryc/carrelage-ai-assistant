import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import MinimalHomeScreen from './src/screens/MinimalHomeScreen';
import theme from './src/utils/theme';

// Create a simple stack navigator with just the home screen
const Stack = createStackNavigator();

const MinimalAppWithPaper = () => {
  console.log('[MinimalAppWithPaper] Initializing');
  
  return (
    <PaperProvider theme={theme}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen
            name="Home"
            component={MinimalHomeScreen}
            options={{ title: 'Paper App' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
};

export default MinimalAppWithPaper; 