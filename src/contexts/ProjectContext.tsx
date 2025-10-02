/**
 * ProjectContext.tsx
 * Context provider for managing project state and operations.
 */
import React, { createContext, useContext, useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ProjectData } from '../utils/storage/StorageUtils';

interface ProjectContextType {
  currentProject: ProjectData | null;
  projects: ProjectData[];
  createProject: (project: ProjectData) => Promise<void>;
  updateProject: (project: ProjectData) => Promise<void>;
  deleteProject: (projectId: string) => Promise<void>;
  loadProjects: () => Promise<void>;
  setCurrentProject: (project: ProjectData | null) => void;
}

const ProjectContext = createContext<ProjectContextType | undefined>(undefined);

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentProject, setCurrentProject] = useState<ProjectData | null>(null);
  const [projects, setProjects] = useState<ProjectData[]>([]);

  const loadProjects = useCallback(async () => {
    try {
      const storedProjects = await AsyncStorage.getItem('projects');
      if (storedProjects) {
        setProjects(JSON.parse(storedProjects));
      }
    } catch (error) {
      console.error('Error loading projects:', error);
    }
  }, []);

  const createProject = useCallback(async (project: ProjectData) => {
    try {
      const updatedProjects = [...projects, project];
      await AsyncStorage.setItem('projects', JSON.stringify(updatedProjects));
      setProjects(updatedProjects);
      setCurrentProject(project);
    } catch (error) {
      console.error('Error creating project:', error);
    }
  }, [projects]);

  const updateProject = useCallback(async (project: ProjectData) => {
    try {
      const updatedProjects = projects.map(p => 
        p.id === project.id ? project : p
      );
      await AsyncStorage.setItem('projects', JSON.stringify(updatedProjects));
      setProjects(updatedProjects);
      setCurrentProject(project);
    } catch (error) {
      console.error('Error updating project:', error);
    }
  }, [projects]);

  const deleteProject = useCallback(async (projectId: string) => {
    try {
      const updatedProjects = projects.filter(p => p.id !== projectId);
      await AsyncStorage.setItem('projects', JSON.stringify(updatedProjects));
      setProjects(updatedProjects);
      if (currentProject?.id === projectId) {
        setCurrentProject(null);
      }
    } catch (error) {
      console.error('Error deleting project:', error);
    }
  }, [projects, currentProject]);

  return (
    <ProjectContext.Provider
      value={{
        currentProject,
        projects,
        createProject,
        updateProject,
        deleteProject,
        loadProjects,
        setCurrentProject,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
};

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}; 