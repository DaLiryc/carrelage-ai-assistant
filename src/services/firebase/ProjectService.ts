import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  serverTimestamp,
  Timestamp
} from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { v4 as uuidv4 } from 'uuid';
import { db, auth } from './config';
import ProjectRepository from '../../utils/ProjectService';
import { MeasurementData, IrregularRoomShape, CameraCalibration } from '../../types/project';

// Interface for project data
export interface Project {
  id: string;
  name: string;
  userId: string | null; // null for local-only projects
  createdAt: number;
  updatedAt: number;
  measurements?: {
    width: string;
    length: string;
    height: string;
    unit: MeasurementUnit;
  };
  tileConfig?: {
    tileWidth: string;
    tileLength: string;
    groutWidth: string;
    pattern: string;
  };
  // More properties will be added as we implement features
}

// Local storage keys
const PROJECTS_STORAGE_KEY = 'carrelage_projects';

// Helper function to merge local and remote projects
const mergeProjects = (localProjects: Project[], remoteProjects: Project[]): Project[] => {
  const projectMap = new Map<string, Project>();
  
  // Add all local projects to the map
  localProjects.forEach(project => {
    projectMap.set(project.id, project);
  });
  
  // Merge or add remote projects, preferring the one with the most recent updatedAt
  remoteProjects.forEach(remoteProject => {
    const localProject = projectMap.get(remoteProject.id);
    
    if (!localProject || remoteProject.updatedAt > localProject.updatedAt) {
      projectMap.set(remoteProject.id, remoteProject);
    }
  });
  
  return Array.from(projectMap.values());
};

// Get all projects (combines local and remote if logged in)
export const getProjects = async (): Promise<Project[]> => {
  try {
    // Get local projects first
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    
    // If user is authenticated, fetch their remote projects and merge
    if (auth.currentUser) {
      try {
        const userId = auth.currentUser.uid;
        const q = query(collection(db, 'projects'), where('userId', '==', userId));
        const querySnapshot = await getDocs(q);
        
        const remoteProjects: Project[] = [];
        querySnapshot.forEach(doc => {
          const data = doc.data();
          remoteProjects.push({
            ...data,
            id: doc.id,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
            updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : data.updatedAt,
          } as Project);
        });
        
        // Merge local and remote projects
        const mergedProjects = mergeProjects(localProjects, remoteProjects);
        
        // Update local storage with merged projects
        await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(mergedProjects));
        
        return mergedProjects;
      } catch (error) {
        console.error('Error fetching remote projects:', error);
        // Fall back to local projects if remote fetch fails
        return localProjects;
      }
    }
    
    return localProjects;
  } catch (error) {
    console.error('Error in getProjects:', error);
    return [];
  }
};

// Get a project by ID (checks local first, then remote)
export const getProjectById = async (id: string): Promise<Project | null> => {
  try {
    // Check local storage first
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const localProject = localProjects.find(p => p.id === id);
    
    // If authenticated, try to get from Firestore
    if (auth.currentUser) {
      try {
        const projectRef = doc(db, 'projects', id);
        const projectSnapshot = await getDoc(projectRef);
        
        if (projectSnapshot.exists()) {
          const data = projectSnapshot.data();
          const remoteProject: Project = {
            ...data,
            id: projectSnapshot.id,
            createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toMillis() : data.createdAt,
            updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toMillis() : data.updatedAt,
          } as Project;
          
          // If remote is newer or local doesn't exist, use remote
          if (!localProject || remoteProject.updatedAt > localProject.updatedAt) {
            // Update local storage
            const updatedProjects = localProjects.filter(p => p.id !== id).concat(remoteProject);
            await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
            
            return remoteProject;
          }
        }
      } catch (error) {
        console.error('Error fetching remote project:', error);
        // Fall back to local if remote fetch fails
      }
    }
    
    return localProject || null;
  } catch (error) {
    console.error('Error in getProjectById:', error);
    return null;
  }
};

// Create a new project
export const createProject = async (name: string): Promise<Project | null> => {
  try {
    const now = Date.now();
    const projectId = uuidv4();
    
    const newProject: Project = {
      id: projectId,
      name: name.trim(),
      userId: auth.currentUser?.uid || null,
      createdAt: now,
      updatedAt: now,
    };
    
    // Save to local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = [...localProjects, newProject];
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
    
    // If authenticated, save to Firestore
    if (auth.currentUser) {
      try {
        // Prepare data for Firestore (convert timestamps)
        const firestoreProject = {
          ...newProject,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        
        await setDoc(doc(db, 'projects', projectId), firestoreProject);
      } catch (error) {
        console.error('Error saving project to Firestore:', error);
        // Continue with local project even if Firestore save fails
      }
    }
    
    return newProject;
  } catch (error) {
    console.error('Error creating project:', error);
    return null;
  }
};

// Update project measurements
export const updateProjectMeasurements = async (
  projectId: string,
  measurements: {
    width: string;
    length: string;
    height: string;
    unit: MeasurementUnit;
  }
): Promise<Project | null> => {
  try {
    // Get the project first
    const project = await getProjectById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }
    
    // Update the project with measurements
    const updatedProject: Project = {
      ...project,
      measurements,
      updatedAt: Date.now(),
    };
    
    // Update local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = localProjects.map(p => p.id === projectId ? updatedProject : p);
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
    
    // If authenticated and project has userId, update in Firestore
    if (auth.currentUser && project.userId) {
      try {
        const projectRef = doc(db, 'projects', projectId);
        
        await updateDoc(projectRef, {
          measurements,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating project in Firestore:', error);
        // Continue with local update even if Firestore update fails
      }
    }
    
    return updatedProject;
  } catch (error) {
    console.error('Error updating project measurements:', error);
    return null;
  }
};

// Update project tile configuration
export const updateProjectTileConfig = async (
  projectId: string,
  tileConfig: {
    tileWidth: string;
    tileLength: string;
    groutWidth: string;
    pattern: string;
  }
): Promise<Project | null> => {
  try {
    // Get the project first
    const project = await getProjectById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }
    
    // Update the project with tile configuration
    const updatedProject: Project = {
      ...project,
      tileConfig,
      updatedAt: Date.now(),
    };
    
    // Update local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = localProjects.map(p => p.id === projectId ? updatedProject : p);
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
    
    // If authenticated and project has userId, update in Firestore
    if (auth.currentUser && project.userId) {
      try {
        const projectRef = doc(db, 'projects', projectId);
        
        await updateDoc(projectRef, {
          tileConfig,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating project in Firestore:', error);
        // Continue with local update even if Firestore update fails
      }
    }
    
    return updatedProject;
  } catch (error) {
    console.error('Error updating project tile config:', error);
    return null;
  }
};

// Delete a project
export const deleteProject = async (projectId: string): Promise<boolean> => {
  try {
    // Remove from local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);

    if (localProjectsJson) {
      const localProjects: Project[] = JSON.parse(localProjectsJson);
      const updatedProjects = localProjects.filter(p => p.id !== projectId);
      await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));
    }

    // If authenticated, delete from Firestore
    if (auth.currentUser) {
      try {
        await setDoc(doc(db, 'projects', projectId), {
          deleted: true,
          deletedAt: serverTimestamp(),
        }, { merge: true });
      } catch (error) {
        console.error('Error deleting project from Firestore:', error);
        // Continue even if Firestore delete fails
      }
    }

    return true;
  } catch (error) {
    console.error('Error deleting project:', error);
    return false;
  }
};

// Update project with enhanced measurement data
export const updateProjectMeasurementData = async (
  projectId: string,
  measurementData: MeasurementData
): Promise<Project | null> => {
  try {
    // Get the project first
    const project = await getProjectById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    // Update the project with enhanced measurement data
    const updatedProject: Project = {
      ...project,
      measurements: {
        width: measurementData.width?.toString() || project.measurements?.width || '',
        length: measurementData.length?.toString() || project.measurements?.length || '',
        height: measurementData.height?.toString() || project.measurements?.height || '',
        unit: measurementData.unit,
      },
      updatedAt: Date.now(),
    };

    // Update local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = localProjects.map(p => p.id === projectId ? updatedProject : p);
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));

    // If authenticated and project has userId, update in Firestore
    if (auth.currentUser && project.userId) {
      try {
        const projectRef = doc(db, 'projects', projectId);

        await updateDoc(projectRef, {
          measurements: updatedProject.measurements,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating project in Firestore:', error);
        // Continue with local update even if Firestore update fails
      }
    }

    return updatedProject;
  } catch (error) {
    console.error('Error updating project measurement data:', error);
    return null;
  }
};

// Update project with irregular room shape data
export const updateProjectIrregularShape = async (
  projectId: string,
  irregularShape: IrregularRoomShape
): Promise<Project | null> => {
  try {
    // Get the project first
    const project = await getProjectById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    // Calculate area if not provided
    const area = irregularShape.area || calculatePolygonArea(irregularShape.points);

    // Update the project with irregular shape data
    const updatedProject: Project = {
      ...project,
      measurements: {
        width: Math.sqrt(area * 1.2).toString(), // Approximate width based on area
        length: Math.sqrt(area / 1.2).toString(), // Approximate length based on area
        height: project.measurements?.height || '',
        unit: project.measurements?.unit || MeasurementUnit.CM,
      },
      updatedAt: Date.now(),
    };

    // Update local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = localProjects.map(p => p.id === projectId ? updatedProject : p);
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));

    // If authenticated and project has userId, update in Firestore
    if (auth.currentUser && project.userId) {
      try {
        const projectRef = doc(db, 'projects', projectId);

        await updateDoc(projectRef, {
          measurements: updatedProject.measurements,
          irregularShape: irregularShape,
          area: area,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating project in Firestore:', error);
        // Continue with local update even if Firestore update fails
      }
    }

    return updatedProject;
  } catch (error) {
    console.error('Error updating project irregular shape:', error);
    return null;
  }
};

// Helper function to calculate polygon area using Shoelace formula
const calculatePolygonArea = (points: { x: number; y: number }[]): number => {
  if (points.length < 3) return 0;

  let area = 0;
  for (let i = 0; i < points.length; i++) {
    const j = (i + 1) % points.length;
    area += points[i].x * points[j].y;
    area -= points[j].x * points[i].y;
  }
  return Math.abs(area) / 2;
};

// Update project with camera calibration data
export const updateProjectCameraCalibration = async (
  projectId: string,
  calibration: CameraCalibration
): Promise<Project | null> => {
  try {
    // Get the project first
    const project = await getProjectById(projectId);
    if (!project) {
      throw new Error(`Project not found: ${projectId}`);
    }

    // Update the project with camera calibration data
    const updatedProject: Project = {
      ...project,
      updatedAt: Date.now(),
    };

    // Update local storage
    const localProjectsJson = await AsyncStorage.getItem(PROJECTS_STORAGE_KEY);
    const localProjects: Project[] = localProjectsJson ? JSON.parse(localProjectsJson) : [];
    const updatedProjects = localProjects.map(p => p.id === projectId ? updatedProject : p);
    await AsyncStorage.setItem(PROJECTS_STORAGE_KEY, JSON.stringify(updatedProjects));

    // If authenticated and project has userId, update in Firestore
    if (auth.currentUser && project.userId) {
      try {
        const projectRef = doc(db, 'projects', projectId);

        await updateDoc(projectRef, {
          cameraCalibration: calibration,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        console.error('Error updating project in Firestore:', error);
        // Continue with local update even if Firestore update fails
      }
    }

    return updatedProject;
  } catch (error) {
    console.error('Error updating project camera calibration:', error);
    return null;
  }
};

export enum MeasurementUnit {
  CM = 'cm',
  INCHES = 'inches',
}