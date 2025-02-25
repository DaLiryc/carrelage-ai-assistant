import React from 'react';
import { SafeAreaView, StatusBar, StyleSheet, TextStyle } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { Provider as PaperProvider } from 'react-native-paper';
import HomeScreen from './src/screens/HomeScreen';
import MeasurementScreen from './src/screens/measurement/MeasurementScreen';
import TileConfigScreen from './src/screens/configuration/TileConfigScreen';
import LayoutPreviewScreen from './src/screens/preview/LayoutPreviewScreen';
import CuttingGuideScreen from './src/screens/preview/CuttingGuideScreen';
import MaterialEstimateScreen from './src/screens/preview/MaterialEstimateScreen';
import ExportScreen from './src/screens/export/ExportScreen';
import ProjectDetailScreen from './src/screens/ProjectDetailScreen';
import ProjectsListScreen from './src/screens/ProjectsListScreen';
import HelpScreen from './src/screens/HelpScreen';
import theme from './src/utils/theme';

// Define the type for our stack navigator parameters
type RootStackParamList = {
  Home: undefined;
  ProjectDetail: { projectId: string };
  ProjectsList: undefined;
  Measurement: undefined;
  TileConfig: { projectId?: string };
  Preview: { projectId: string };
  CuttingGuide: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
  Help: undefined;
};

const Stack = createStackNavigator<RootStackParamList>();

// Default stack navigation options
const defaultScreenOptions = {
  headerStyle: {
    backgroundColor: theme.colors.primary,
  },
  headerTintColor: theme.themeColors.white,
  headerTitleStyle: {
    fontWeight: 'bold',
  } as TextStyle,
};

const App = () => {
  return (
    <PaperProvider>
      <NavigationContainer>
        <SafeAreaView style={styles.container}>
          <StatusBar 
            barStyle="light-content" 
            backgroundColor={theme.colors.primary}
          />
          <Stack.Navigator 
            initialRouteName="Home"
            screenOptions={defaultScreenOptions}
          >
            <Stack.Screen 
              name="Home" 
              component={HomeScreen} 
              options={{ title: 'Carrelage AI Assistant' }}
            />
            <Stack.Screen 
              name="ProjectDetail" 
              component={ProjectDetailScreen} 
              options={{ title: 'Project Details' }}
            />
            <Stack.Screen 
              name="ProjectsList" 
              component={ProjectsListScreen} 
              options={{ title: 'All Projects' }}
            />
            <Stack.Screen 
              name="Measurement" 
              component={MeasurementScreen} 
              options={{ title: 'Room Measurement' }}
            />
            <Stack.Screen 
              name="TileConfig" 
              component={TileConfigScreen} 
              options={{ title: 'Tile Configuration' }}
            />
            <Stack.Screen 
              name="Preview" 
              component={LayoutPreviewScreen} 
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
              name="Export" 
              component={ExportScreen} 
              options={{ title: 'Export Project' }}
            />
            <Stack.Screen 
              name="Help" 
              component={HelpScreen} 
              options={{ title: 'Help & Tutorials' }}
            />
          </Stack.Navigator>
        </SafeAreaView>
      </NavigationContainer>
    </PaperProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App; 