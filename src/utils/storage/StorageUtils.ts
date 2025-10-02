/**
 * StorageUtils.ts
 * Lower-level storage utilities for the Tile Cutting Guide app.
 * All project CRUD operations should be routed through ProjectRepository (src/utils/ProjectService.ts).
 * This file is for internal utilities and should not be used directly by screens or components.
 *
 * Versioning: Each ProjectData object includes a `version` field. When loading a project, its version is checked and migrated if needed.
 * Migration logic is handled in getProject and getAllProjects. Increment the version constant on schema changes and update migration logic accordingly.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';
import { Point } from '../calculations/MeasurementUtils';

// Storage keys
const STORAGE_KEYS = {
  PROJECTS: 'tile_cutting_app_projects',
  CURRENT_PROJECT: 'tile_cutting_app_current_project',
};

// Tile pattern type
export type TilePattern = 'grid' | 'brick' | 'herringbone' | 'diagonal';

// Tile configuration interface
export interface TileConfig {
  width: number;
  length: number;
  thickness: number;
  pattern: TilePattern;
  groutWidth: number;
  wallSpacing: number;
}

// Current schema version
export const PROJECT_SCHEMA_VERSION = 1;

// Custom error class for storage operations
export class StorageError extends Error {
  code: string;
  
  constructor(message: string, code: string) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
  }
}

// Project data interface
export interface ProjectData {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  version: number;
  roomType: 'rectangular' | 'l-shaped' | 'u-shaped' | 'custom';
  dimensions: {
    width: number;
    length: number;
  };
  unit: 'meters' | 'feet' | 'inches';
  images: string[];
  tileConfig: {
    pattern: 'grid' | 'herringbone' | 'diagonal' | 'custom';
    tileWidth: number;
    tileHeight: number;
    groutWidth: number;
    tileColor: string;
    groutColor: string;
    unit: 'meters' | 'feet' | 'inches';
  };
  layoutResults: {
    totalTiles: number;
    wholeTiles: number;
    cutTiles: number;
    wastagePercentage: number;
  };
}

/**
 * Type guard to check if dimensions are for a rectangular room
 */
export const isRectangularDimensions = (
  dimensions: ProjectData['dimensions']
): dimensions is { width: number; length: number } => {
  return 'width' in dimensions && 'length' in dimensions;
};

/**
 * Type guard to check if dimensions are for an irregular room
 */
export const isIrregularDimensions = (
  dimensions: ProjectData['dimensions']
): dimensions is { points: Point[]; area: number; perimeter: number } => {
  return 'points' in dimensions && 'area' in dimensions && 'perimeter' in dimensions;
};

/**
 * Save a captured image to local storage
 * @param imageUri URI of the captured image
 * @returns Promise resolving to the new URI of the saved image
 */
export const saveImage = async (imageUri: string): Promise<string> => {
  try {
    // Generate a unique filename
    const timestamp = new Date().getTime();
    const filename = `room_image_${timestamp}.jpg`;
    
    // Determine the destination path
    const destPath = Platform.OS === 'ios' 
      ? `${RNFS.DocumentDirectoryPath}/${filename}`
      : `${RNFS.ExternalDirectoryPath}/${filename}`;
    
    // Copy the image to the app's storage
    await RNFS.copyFile(imageUri, destPath);
    
    return destPath;
  } catch (error) {
    console.error('Error saving image:', error);
    // If there's an error, return the original URI
    return imageUri;
  }
};

/**
 * Delete an image from local storage
 * @param imageUri URI of the image to delete
 * @returns Promise resolving to a boolean indicating success
 */
export const deleteImage = async (imageUri: string): Promise<boolean> => {
  try {
    // Check if the file exists
    const exists = await RNFS.exists(imageUri);
    if (exists) {
      await RNFS.unlink(imageUri);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error deleting image:', error);
    return false;
  }
};

// Migration function
function migrateProject(project: any): ProjectData {
  let migrated = { ...project };
  if (!('version' in migrated)) {
    // Migration for legacy projects (version 0 to 1)
    migrated.version = 1;
    // Add any additional migration logic here
  }
  // Future migrations: if (migrated.version < X) { ... }
  return migrated as ProjectData;
}

/**
 * Save a project to local storage
 * @param project Project data to save
 * @returns Promise resolving to the saved project
 * @throws StorageError if validation fails or storage operation fails
 */
export const saveProject = async (project: ProjectData): Promise<ProjectData> => {
  try {
    // Validate project data
    if (!project.id) {
      throw new StorageError('Project ID is required', 'INVALID_PROJECT');
    }
    if (!project.name?.trim()) {
      throw new StorageError('Project name is required', 'INVALID_PROJECT');
    }

    const existingProjectsJson = await AsyncStorage.getItem(STORAGE_KEYS.PROJECTS);
    const existingProjects: ProjectData[] = existingProjectsJson 
      ? JSON.parse(existingProjectsJson).map(migrateProject)
      : [];

    // Check for duplicate names
    const duplicateName = existingProjects.find(
      p => p.name.toLowerCase() === project.name.toLowerCase() && p.id !== project.id
    );
    if (duplicateName) {
      throw new StorageError('A project with this name already exists', 'DUPLICATE_NAME');
    }

    const updatedProject = {
      ...project,
      updatedAt: new Date().getTime(),
      version: PROJECT_SCHEMA_VERSION,
    };

    const projectIndex = existingProjects.findIndex(p => p.id === project.id);
    if (projectIndex >= 0) {
      existingProjects[projectIndex] = updatedProject;
    } else {
      existingProjects.push(updatedProject);
    }

    await AsyncStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(existingProjects));
    await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_PROJECT, project.id);
    return updatedProject;
  } catch (error) {
    if (error instanceof StorageError) {
      throw error;
    }
    throw new StorageError(
      'Failed to save project: ' + (error instanceof Error ? error.message : String(error)),
      'SAVE_FAILED'
    );
  }
};

/**
 * Get a project by ID
 * @param projectId ID of the project to retrieve
 * @returns Promise resolving to the project data or null if not found
 * @throws StorageError if storage operation fails
 */
export const getProject = async (projectId: string): Promise<ProjectData | null> => {
  try {
    if (!projectId) {
      throw new StorageError('Project ID is required', 'INVALID_ID');
    }

    const projectsJson = await AsyncStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!projectsJson) return null;

    const projects: ProjectData[] = JSON.parse(projectsJson).map(migrateProject);
    const project = projects.find(p => p.id === projectId);

    if (!project) {
      return null;
    }

    return project;
  } catch (error) {
    if (error instanceof StorageError) {
      throw error;
    }
    throw new StorageError(
      'Failed to get project: ' + (error instanceof Error ? error.message : String(error)),
      'GET_FAILED'
    );
  }
};

/**
 * Get all projects
 * @returns Promise resolving to an array of all projects
 */
export const getAllProjects = async (): Promise<ProjectData[]> => {
  try {
    const projectsJson = await AsyncStorage.getItem(STORAGE_KEYS.PROJECTS);
    return projectsJson ? JSON.parse(projectsJson).map(migrateProject) : [];
  } catch (error) {
    console.error('Error getting all projects:', error);
    return [];
  }
};

/**
 * Delete a project
 * @param projectId ID of the project to delete
 * @returns Promise resolving to a boolean indicating success
 */
export const deleteProject = async (projectId: string): Promise<boolean> => {
  try {
    // Get the project first to delete associated images
    const project = await getProject(projectId);
    if (project) {
      // Delete associated images
      for (const imageUri of project.images) {
        await deleteImage(imageUri);
      }
    }
    
    // Get all projects
    const projectsJson = await AsyncStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!projectsJson) return false;
    
    const projects: ProjectData[] = JSON.parse(projectsJson);
    const updatedProjects = projects.filter(p => p.id !== projectId);
    
    // Save updated projects list
    await AsyncStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updatedProjects));
    
    // If this was the current project, clear that setting
    const currentProjectId = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_PROJECT);
    if (currentProjectId === projectId) {
      await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_PROJECT);
    }
    
    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
};

/**
 * Get the current project
 * @returns Promise resolving to the current project or null if none
 */
export const getCurrentProject = async (): Promise<ProjectData | null> => {
  try {
    const currentProjectId = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_PROJECT);
    if (!currentProjectId) return null;
    
    return getProject(currentProjectId);
  } catch (error) {
    console.error('Error getting current project:', error);
    return null;
  }
}; 