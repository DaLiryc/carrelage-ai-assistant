/**
 * Project Service
 * Provides methods for creating, updating, and managing projects
 */
import { v4 as uuidv4 } from 'uuid';
import {
  ProjectData,
  TileConfig,
  saveProject,
  getProject,
  getAllProjects,
  deleteProject,
  getCurrentProject
} from './storage/StorageUtils';

/**
 * Create a new project with the given name
 * @param name Project name
 * @returns Promise resolving to the created project
 */
export const createProject = async (name: string): Promise<ProjectData> => {
  // Create a new project with default values
  const newProject: ProjectData = {
    id: uuidv4(),
    name,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    roomType: 'rectangular',
    dimensions: {
      width: 0,
      length: 0
    },
    unit: 'meters',
    images: []
  };

  // Save the project
  return saveProject(newProject);
};

/**
 * Update project measurements
 * @param projectId Project ID
 * @param width Room width
 * @param length Room length
 * @param height Room height (optional)
 * @returns Promise resolving to the updated project
 */
export const updateProjectMeasurements = async (
  projectId: string,
  width: number,
  length: number,
  height?: number
): Promise<ProjectData | null> => {
  // Get the project
  const project = await getProject(projectId);
  if (!project) return null;

  // Update the project dimensions
  const updatedProject: ProjectData = {
    ...project,
    roomType: 'rectangular',
    dimensions: {
      width,
      length
    }
  };

  // Save the updated project
  return saveProject(updatedProject);
};

/**
 * Update project tile configuration
 * @param projectId Project ID
 * @param tileConfig Tile configuration
 * @returns Promise resolving to the updated project
 */
export const updateProjectTileConfig = async (
  projectId: string,
  tileConfig: TileConfig
): Promise<ProjectData | null> => {
  // Get the project
  const project = await getProject(projectId);
  if (!project) return null;

  // Update the project tile configuration
  const updatedProject: ProjectData = {
    ...project,
    tileConfig
  };

  // Save the updated project
  return saveProject(updatedProject);
};

/**
 * Update project layout results
 * @param projectId Project ID
 * @param layoutResults Layout results
 * @returns Promise resolving to the updated project
 */
export const updateProjectLayoutResults = async (
  projectId: string,
  layoutResults: ProjectData['layoutResults']
): Promise<ProjectData | null> => {
  // Get the project
  const project = await getProject(projectId);
  if (!project) return null;

  // Update the project layout results
  const updatedProject: ProjectData = {
    ...project,
    layoutResults
  };

  // Save the updated project
  return saveProject(updatedProject);
};

/**
 * Get all projects sorted by updated date (newest first)
 * @returns Promise resolving to an array of all projects
 */
export const getProjects = async (): Promise<ProjectData[]> => {
  const projects = await getAllProjects();
  return projects.sort((a, b) => b.updatedAt - a.updatedAt);
};

/**
 * Get a project by ID
 * @param projectId Project ID
 * @returns Promise resolving to the project or null if not found
 */
export const getProjectById = async (projectId: string): Promise<ProjectData | null> => {
  return getProject(projectId);
};

/**
 * Delete a project
 * @param projectId Project ID
 * @returns Promise resolving to a boolean indicating success
 */
export const removeProject = async (projectId: string): Promise<boolean> => {
  return deleteProject(projectId);
};

/**
 * Get the current project
 * @returns Promise resolving to the current project or null if none
 */
export const getActiveProject = async (): Promise<ProjectData | null> => {
  return getCurrentProject();
};
