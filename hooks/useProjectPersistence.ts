
import { useCallback } from 'react';
import type { Project } from '../types';

const STORAGE_KEY = 'agentic_projects';

export const useProjectPersistence = () => {
    const loadProjects = useCallback((): Record<string, Project> => {
        try {
            const storedProjects = localStorage.getItem(STORAGE_KEY);
            if (storedProjects) {
                const projects = JSON.parse(storedProjects);
                // Ensure timestamps are Date objects after parsing
                Object.values(projects).forEach((proj: any) => {
                    if (proj.simulationState?.generatedArtifacts) {
                        Object.values(proj.simulationState.generatedArtifacts).forEach((art: any) => {
                            if (art.timestamp) {
                                art.timestamp = new Date(art.timestamp);
                            }
                        });
                    }
                });
                return projects;
            }
        } catch (error) {
            console.error("Failed to load projects from localStorage", error);
        }
        return {};
    }, []);

    const saveProjects = useCallback((projects: Record<string, Project>) => {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
        } catch (error) {
            console.error("Failed to save projects to localStorage", error);
        }
    }, []);

    return { loadProjects, saveProjects };
};
