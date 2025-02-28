/**
 * Navigation types for the application
 */

export type RootStackParamList = {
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