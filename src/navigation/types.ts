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
  TileConfig: { projectData?: ProjectData };
  Preview: { projectData: ProjectData };
  CuttingGuide: { projectData: ProjectData };
  MaterialEstimate: { projectData: ProjectData };
  MultiRoomLayout: { projectData: ProjectData };
  Export: { projectData: ProjectData };
  Help: undefined;
  PatternTutorials: undefined;
  PatternRecommendations: undefined;
  Onboarding: undefined;
  ShareProjects: undefined;
  ShareProjectDetail: { projectId: string };
};
