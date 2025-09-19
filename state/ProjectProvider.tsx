

import React, { useReducer, useMemo, useEffect, useCallback, useRef } from 'react';
import ProjectContext from './ProjectContext';
import { projectReducer, initialProjectState } from './projectReducer';
import { useProjectPersistence } from '../hooks/useProjectPersistence';
import type { SimulationState, Project } from '../types';
import { useCollaboration } from './CollaborationProvider';
import collaborationService from '../services/collaborationService';

const SAVE_DEBOUNCE_MS = 500; // Debounce saves to improve performance during rapid state changes

export const ProjectProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useCollaboration();
  const [projectState, projectDispatch] = useReducer(projectReducer, initialProjectState);
  const { loadProjects, saveProjects } = useProjectPersistence();
  const lastUpdateOrigin = useRef<'local' | 'external'>('local');
  const hasLoaded = useRef(false);
  const saveTimeoutRef = useRef<number | null>(null);

  // Load projects from localStorage on initial mount
  useEffect(() => {
    const projects = loadProjects();
    projectDispatch({ type: 'LOAD_PROJECTS', payload: projects });
    hasLoaded.current = true;
  }, [loadProjects]);

  // Subscribe to external changes
  useEffect(() => {
    if (user.id === 'loading') return;

    const handleExternalUpdate = (projectId: string, project: Project) => {
        lastUpdateOrigin.current = 'external';
        projectDispatch({ type: 'SYNC_PROJECT', payload: { projectId, project } });
    };

    collaborationService.subscribe(handleExternalUpdate);

    return () => collaborationService.unsubscribe();
  }, [user.id]);

  // Debounced: Save projects to localStorage and publish local changes
  useEffect(() => {
    if (!hasLoaded.current) return;

    // Clear any existing save timeout
    if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
    }

    // Set a new timeout to save after a delay
    saveTimeoutRef.current = window.setTimeout(() => {
        // Only publish if the change was made locally
        if (lastUpdateOrigin.current === 'local') {
            if (projectState.activeProjectId) {
                const activeProject = projectState.projects[projectState.activeProjectId];
                if (activeProject) {
                    collaborationService.publish(projectState.activeProjectId, activeProject, user.id);
                }
            }
        }

        // Always save to local storage for persistence
        saveProjects(projectState.projects);
        
        // Reset the origin tracker after the save has completed
        lastUpdateOrigin.current = 'local';

    }, SAVE_DEBOUNCE_MS);

    // Cleanup function to clear timeout if component unmounts
    return () => {
        if (saveTimeoutRef.current) {
            clearTimeout(saveTimeoutRef.current);
        }
    };
  }, [projectState.projects, projectState.activeProjectId, user.id, saveProjects]);


  const updateActiveProjectState = useCallback((newState: SimulationState) => {
    if (projectState.activeProjectId) {
        lastUpdateOrigin.current = 'local'; // Mark this change as local
        projectDispatch({
            type: 'UPDATE_PROJECT_STATE',
            payload: {
                projectId: projectState.activeProjectId,
                newState
            }
        });
    }
  }, [projectState.activeProjectId]);

  const contextValue = useMemo(() => ({
    projectState,
    projectDispatch,
    updateActiveProjectState,
  }), [projectState, updateActiveProjectState]);

  return (
    <ProjectContext.Provider value={contextValue}>
      {children}
    </ProjectContext.Provider>
  );
};
