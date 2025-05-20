/**
 * Navigation types for the application
 */

import { TileConfig } from '../types/tileConfig';
import { ProjectData } from '../types/project';

export type RootStackParamList = {
  // Auth routes
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  ResetPassword: { token: string };
  
  // Main routes
  Home: undefined;
  ProjectsList: undefined;
  ProjectDetail: { projectId: string };
  Measurements: { projectName?: string };
  TileConfig: undefined;
  Preview: {
    config?: TileConfig;
    projectId?: string;
  };
  CuttingGuide: { projectData: ProjectData };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
  Help: undefined;
  PatternTutorials: undefined;
  Onboarding: undefined;
}; 