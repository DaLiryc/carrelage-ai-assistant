/**
 * ProjectRepository.ts
 * Repository for all project CRUD operations in the Tile Cutting Guide app.
 * Provides a single abstraction for saving, loading, updating, and deleting projects.
 * Uses AsyncStorage (with web polyfill) for cross-platform persistence.
 * All project-related data access should go through this repository.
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

// Storage key for all projects
const PROJECTS_STORAGE_KEY = 'tile_cutting_app_projects';

export interface ProjectRepository {
  createProject: (name: string) => Promise<ProjectData>;
  updateProject: (project: ProjectData) => Promise<ProjectData>;
  getProjectById: (id: string) => Promise<ProjectData | null>;
  getAllProjects: () => Promise<ProjectData[]>;
  deleteProject: (id: string) => Promise<boolean>;
  getCurrentProject: () => Promise<ProjectData | null>;
}

const repository: ProjectRepository = {
  async createProject(name: string) {
    const newProject: ProjectData = {
      id: uuidv4(),
      name,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      roomType: 'rectangular',
      dimensions: { width: 0, length: 0 },
      unit: 'meters',
      images: [],
    };
    await saveProject(newProject);
    return newProject;
  },

  async updateProject(project: ProjectData) {
    return saveProject(project);
  },

  async getProjectById(id: string) {
    return getProject(id);
  },

  async getAllProjects() {
    return getAllProjects();
  },

  async deleteProject(id: string) {
    return deleteProjectFromStorage(id);
  },

  async getCurrentProject() {
    return getCurrentProject();
  },
};

export default repository;
