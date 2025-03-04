/**
 * Navigation types for the application
 */

export type RootStackParamList = {
  // Auth routes
  Login: undefined;
  Register: undefined;
  ForgotPassword: undefined;
  
  // Main app routes
  Home: undefined;
  ProjectsList: undefined;
  ProjectDetail: { projectId: string };
  Measurement: { projectName?: string };
  TileConfig: { projectId?: string };
  Preview: { projectId: string };
  CuttingGuide: { projectId: string };
  MaterialEstimate: { projectId: string };
  Export: { projectId: string };
  Help: undefined;
}; 