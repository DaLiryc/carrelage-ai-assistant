/**
 * Project Service
 * Provides methods for creating, updating, and managing projects
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import {
  ProjectData,
  TileConfig,
  saveProject,
  getProject,
  getAllProjects,
  deleteProject as deleteProjectFromStorage,
  getCurrentProject
} from './storage/StorageUtils';

// Project interface
export interface Project {
  id: string;
  name: string;
  userId?: string;
  createdAt: string;
  updatedAt: string;
  measurements?: {
    roomWidth: number;
    roomLength: number;
    unit: 'cm' | 'inches';
  };
  tileConfig?: {
    tileWidth: number;
    tileLength: number;
    groutSize: number;
    unit: 'cm' | 'inches';
  };
}

// Storage keys
const PROJECTS_STORAGE_KEY = 'carrelage_projects';

/**
 * Create a new project with the given name
 * @param name Project name
 * @returns Promise resolving to the created project
 */
export const createProject = async (name: string): Promise<Project> => {
  try {
    // Create a new project object
    const project: Project = {
      id: uuidv4(),
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Get existing projects
    const existingProjects = await getProjects();
    
    // Add new project
    const updatedProjects = [...existingProjects, project];
    
    // Save to storage
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
    
    return project;
  } catch (error) {
    console.error('Error creating project:', error);
    throw new Error('Failed to create project');
  }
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
  measurements: Project['measurements']
): Promise<Project | null> => {
  try {
    const projects = await getProjects();
    const index = projects.findIndex(project => project.id === projectId);
    
    if (index === -1) {
      throw new Error('Project not found');
    }
    
    // Update the project
    const updatedProject = {
      ...projects[index],
      measurements,
      updatedAt: new Date().toISOString(),
    };
    
    projects[index] = updatedProject;
    
    // Save to storage
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    
    return updatedProject;
  } catch (error) {
    console.error('Error updating project measurements:', error);
    throw new Error('Failed to update project measurements');
  }
};

/**
 * Update project tile configuration
 * @param projectId Project ID
 * @param tileConfig Tile configuration
 * @returns Promise resolving to the updated project
 */
export const updateProjectTileConfig = async (
  projectId: string,
  tileConfig: Project['tileConfig']
): Promise<Project | null> => {
  try {
    const projects = await getProjects();
    const index = projects.findIndex(project => project.id === projectId);
    
    if (index === -1) {
      throw new Error('Project not found');
    }
    
    // Update the project
    const updatedProject = {
      ...projects[index],
      tileConfig,
      updatedAt: new Date().toISOString(),
    };
    
    projects[index] = updatedProject;
    
    // Save to storage
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(projects));
    
    return updatedProject;
  } catch (error) {
    console.error('Error updating project tile config:', error);
    throw new Error('Failed to update project tile configuration');
  }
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
export const getProjects = async (): Promise<Project[]> => {
  try {
    const projectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    return projectsJson ? JSON.parse(projectsJson) : [];
  } catch (error) {
    console.error('Error getting projects:', error);
    return [];
  }
};

/**
 * Get a project by ID
 * @param projectId Project ID
 * @returns Promise resolving to the project or null if not found
 */
export const getProjectById = async (id: string): Promise<Project | null> => {
  try {
    const projects = await getProjects();
    return projects.find(project => project.id === id) || null;
  } catch (error) {
    console.error('Error getting project by ID:', error);
    return null;
  }
};

/**
 * Delete a project
 * @param projectId Project ID
 * @returns Promise resolving to a boolean indicating success
 */
export const removeProject = async (projectId: string): Promise<void> => {
  try {
    const projects = await getProjects();
    const filteredProjects = projects.filter(project => project.id !== projectId);
    
    // Save to storage
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(filteredProjects));
  } catch (error) {
    console.error('Error deleting project:', error);
    throw new Error('Failed to delete project');
  }
};

/**
 * Get the current project
 * @returns Promise resolving to the current project or null if none
 */
export const getActiveProject = async (): Promise<ProjectData | null> => {
  return getCurrentProject();
};
