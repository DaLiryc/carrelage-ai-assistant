/**
 * StorageUtils.test.ts
 * Unit tests for the storage utilities in the Tile Cutting Guide app.
 * Tests cover CRUD operations, error handling, and validation.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import {
  saveProject,
  getProject,
  getAllProjects,
  deleteProject,
  getCurrentProject,
  StorageError,
  PROJECT_SCHEMA_VERSION,
  ProjectData,
} from '../StorageUtils';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

describe('StorageUtils', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    // Reset AsyncStorage mock implementation
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
  });

  describe('saveProject', () => {
    const mockProject: ProjectData = {
      id: uuidv4(),
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: PROJECT_SCHEMA_VERSION,
      roomType: 'rectangular',
      dimensions: { width: 100, length: 100 },
      unit: 'meters',
      images: [],
      tileConfig: {
        pattern: 'grid',
        tileWidth: 30,
        tileHeight: 30,
        groutWidth: 2,
        tileColor: 'white',
        groutColor: 'gray',
        unit: 'meters'
      },
      layoutResults: {
        totalTiles: 12,
        wholeTiles: 9,
        cutTiles: 3,
        wastagePercentage: 15
      }
    };

    it('should save a valid project', async () => {
      await saveProject(mockProject);
      expect(AsyncStorage.setItem).toHaveBeenCalledTimes(2);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'tile_cutting_app_projects',
        expect.any(String)
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'tile_cutting_app_current_project',
        mockProject.id
      );
    });

    it('should throw StorageError for invalid project', async () => {
      const invalidProject = { ...mockProject, id: '' };
      await expect(saveProject(invalidProject)).rejects.toThrow(StorageError);
      await expect(saveProject(invalidProject)).rejects.toMatchObject({
        code: 'INVALID_PROJECT',
      });
    });

    it('should throw StorageError for duplicate project names', async () => {
      const existingProjects = [mockProject];
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(existingProjects)
      );

      const duplicateProject: ProjectData = {
        ...mockProject,
        id: uuidv4(),
        name: mockProject.name,
      };

      await expect(saveProject(duplicateProject)).rejects.toThrow(StorageError);
      await expect(saveProject(duplicateProject)).rejects.toMatchObject({
        code: 'DUPLICATE_NAME',
      });
    });
  });

  describe('getProject', () => {
    const mockProject: ProjectData = {
      id: uuidv4(),
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: PROJECT_SCHEMA_VERSION,
      roomType: 'rectangular',
      dimensions: { width: 100, length: 100 },
      unit: 'meters',
      images: [],
      tileConfig: {
        pattern: 'grid',
        tileWidth: 30,
        tileHeight: 30,
        groutWidth: 2,
        tileColor: 'white',
        groutColor: 'gray',
        unit: 'meters'
      },
      layoutResults: {
        totalTiles: 12,
        wholeTiles: 9,
        cutTiles: 3,
        wastagePercentage: 15
      }
    };

    it('should return project when found', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([mockProject])
      );

      const result = await getProject(mockProject.id);
      expect(result).toEqual(mockProject);
    });

    it('should return null when project not found', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([])
      );

      const result = await getProject(uuidv4());
      expect(result).toBeNull();
    });

    it('should throw StorageError for invalid project ID', async () => {
      await expect(getProject('')).rejects.toThrow(StorageError);
      await expect(getProject('')).rejects.toMatchObject({
        code: 'INVALID_ID',
      });
    });
  });

  describe('getAllProjects', () => {
    it('should return empty array when no projects exist', async () => {
      const result = await getAllProjects();
      expect(result).toEqual([]);
    });

    it('should return all projects when they exist', async () => {
      const mockProjects: ProjectData[] = [
        {
          id: uuidv4(),
          name: 'Project 1',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          version: PROJECT_SCHEMA_VERSION,
          roomType: 'rectangular',
          dimensions: { width: 100, length: 100 },
          unit: 'meters',
          images: [],
          tileConfig: {
            pattern: 'grid',
            tileWidth: 30,
            tileHeight: 30,
            groutWidth: 2,
            tileColor: 'white',
            groutColor: 'gray',
            unit: 'meters'
          },
          layoutResults: {
            totalTiles: 12,
            wholeTiles: 9,
            cutTiles: 3,
            wastagePercentage: 15
          }
        },
        {
          id: uuidv4(),
          name: 'Project 2',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          version: PROJECT_SCHEMA_VERSION,
          roomType: 'rectangular',
          dimensions: { width: 200, length: 200 },
          unit: 'meters',
          images: [],
          tileConfig: {
            pattern: 'grid',
            tileWidth: 30,
            tileHeight: 30,
            groutWidth: 2,
            tileColor: 'white',
            groutColor: 'gray',
            unit: 'meters'
          },
          layoutResults: {
            totalTiles: 49,
            wholeTiles: 45,
            cutTiles: 4,
            wastagePercentage: 8
          }
        },
      ];

      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify(mockProjects)
      );

      const result = await getAllProjects();
      expect(result).toEqual(mockProjects);
    });
  });

  describe('deleteProject', () => {
    const mockProject: ProjectData = {
      id: uuidv4(),
      name: 'Test Project',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: PROJECT_SCHEMA_VERSION,
      roomType: 'rectangular',
      dimensions: { width: 100, length: 100 },
      unit: 'meters',
      images: [],
      tileConfig: {
        pattern: 'grid',
        tileWidth: 30,
        tileHeight: 30,
        groutWidth: 2,
        tileColor: 'white',
        groutColor: 'gray',
        unit: 'meters'
      },
      layoutResults: {
        totalTiles: 12,
        wholeTiles: 9,
        cutTiles: 3,
        wastagePercentage: 15
      }
    };

    it('should delete project successfully', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([mockProject])
      );

      const result = await deleteProject(mockProject.id);
      expect(result).toBe(true);
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'tile_cutting_app_projects',
        '[]'
      );
    });

    it('should return false when project not found', async () => {
      (AsyncStorage.getItem as jest.Mock).mockResolvedValueOnce(
        JSON.stringify([])
      );

      const result = await deleteProject(uuidv4());
      expect(result).toBe(false);
    });
  });
}); 