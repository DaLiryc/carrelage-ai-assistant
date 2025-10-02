/**
 * navigation.ts
 * Type definitions for navigation in the app.
 */
import { NavigatorScreenParams, RouteProp } from '@react-navigation/native';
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

// Navigation props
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

// Route props
export type LoginScreenRouteProp = RouteProp<RootStackParamList, 'Login'>;
export type RegisterScreenRouteProp = RouteProp<RootStackParamList, 'Register'>;
export type ForgotPasswordScreenRouteProp = RouteProp<RootStackParamList, 'ForgotPassword'>;
export type HomeScreenRouteProp = RouteProp<RootStackParamList, 'Home'>;
export type ProjectDetailsScreenRouteProp = RouteProp<RootStackParamList, 'ProjectDetails'>;
export type RoomTypeScreenRouteProp = RouteProp<RootStackParamList, 'RoomType'>;
export type RoomDimensionsScreenRouteProp = RouteProp<RootStackParamList, 'RoomDimensions'>;
export type CustomShapeScreenRouteProp = RouteProp<RootStackParamList, 'CustomShape'>;
export type TilePatternScreenRouteProp = RouteProp<RootStackParamList, 'TilePattern'>;
export type ExportScreenRouteProp = RouteProp<RootStackParamList, 'Export'>;

// Screen props
export interface LoginScreenProps {
  navigation: LoginScreenNavigationProp;
  route: LoginScreenRouteProp;
}

export interface RegisterScreenProps {
  navigation: RegisterScreenNavigationProp;
  route: RegisterScreenRouteProp;
}

export interface ForgotPasswordScreenProps {
  navigation: ForgotPasswordScreenNavigationProp;
  route: ForgotPasswordScreenRouteProp;
}

export interface HomeScreenProps {
  navigation: HomeScreenNavigationProp;
  route: HomeScreenRouteProp;
}

export interface ProjectDetailsScreenProps {
  navigation: ProjectDetailsScreenNavigationProp;
  route: ProjectDetailsScreenRouteProp;
}

export interface RoomTypeScreenProps {
  navigation: RoomTypeScreenNavigationProp;
  route: RoomTypeScreenRouteProp;
}

export interface RoomDimensionsScreenProps {
  navigation: RoomDimensionsScreenNavigationProp;
  route: RoomDimensionsScreenRouteProp;
}

export interface CustomShapeScreenProps {
  navigation: CustomShapeScreenNavigationProp;
  route: CustomShapeScreenRouteProp;
}

export interface TilePatternScreenProps {
  navigation: TilePatternScreenNavigationProp;
  route: TilePatternScreenRouteProp;
}

export interface ExportScreenProps {
  navigation: ExportScreenNavigationProp;
  route: ExportScreenRouteProp;
} 