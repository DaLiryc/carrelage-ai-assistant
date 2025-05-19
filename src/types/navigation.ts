/**
 * navigation.ts
 * Type definitions for navigation in the app.
 */
import { NavigatorScreenParams } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  Home: undefined;
  ProjectDetails: { projectId: string };
  RoomType: { projectId: string };
  RoomDimensions: { projectId: string; roomId: string };
  CustomShape: { projectId: string };
  TilePattern: { projectId: string; roomId: string };
  Export: { projectId: string };
};

export type RootStackNavigationProp = StackNavigationProp<RootStackParamList>;

export type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;
export type RegisterScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Register'>;
export type ForgotPasswordScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ForgotPassword'>;
export type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;
export type ProjectDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ProjectDetails'>;
export type RoomTypeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RoomType'>;
export type RoomDimensionsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'RoomDimensions'>;
export type CustomShapeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'CustomShape'>;
export type TilePatternScreenNavigationProp = StackNavigationProp<RootStackParamList, 'TilePattern'>;
export type ExportScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Export'>; 