import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from './types';

// Import screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import HomeScreen from '../screens/HomeScreen';
import MeasurementsScreen from '../screens/MeasurementsScreen';
import TileConfigScreen from '../screens/TileConfigScreen';
import PreviewScreen from '../screens/preview/PreviewScreen';
import CuttingGuideScreen from '../screens/preview/CuttingGuideScreen';
import MaterialEstimateScreen from '../screens/preview/MaterialEstimateScreen';
import PatternTutorialsScreen from '../screens/PatternTutorialsScreen';
import OnboardingScreen from '../screens/onboarding/OnboardingScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const AppNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Login"
      screenOptions={{
        headerShown: true,
      }}
    >
      {/* Auth routes */}
      <Stack.Screen
        name="Login"
        component={LoginScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={RegisterScreen}
        options={{ headerShown: false }}
      />

      {/* Main routes */}
      <Stack.Screen
        name="Home"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Measurements"
        component={MeasurementsScreen}
        options={{ title: 'Room Measurements' }}
      />
      <Stack.Screen
        name="TileConfig"
        component={TileConfigScreen}
        options={{ title: 'Tile Configuration' }}
      />
      <Stack.Screen
        name="Preview"
        component={PreviewScreen}
        options={{ title: 'Layout Preview' }}
      />
      <Stack.Screen
        name="CuttingGuide"
        component={CuttingGuideScreen}
        options={{ title: 'Cutting Guide' }}
      />
      <Stack.Screen
        name="MaterialEstimate"
        component={MaterialEstimateScreen}
        options={{ title: 'Material Estimate' }}
      />
      <Stack.Screen
        name="PatternTutorials"
        component={PatternTutorialsScreen}
        options={{ title: 'Pattern Tutorials' }}
      />
      <Stack.Screen
        name="Onboarding"
        component={OnboardingScreen}
        options={{ headerShown: false }}
      />
    </Stack.Navigator>
  );
};

export default AppNavigator; 