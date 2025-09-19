

import type { ProjectState, ProjectAction, Project } from '../types';
import { initialState as initialSimState } from './simulationReducer';

export const initialProjectState: ProjectState = {
  projects: {},
  activeProjectId: null,
  currentView: 'dashboard',
  selectedLogo: 'orbit',
};

const getProjectNameFromPrompt = (prompt: string): string => {
    const words = prompt.trim().split(/\s+/);
    if (words.length <= 8) {
        return prompt;
    }
    return words.slice(0, 8).join(' ') + '...';
}

export const projectReducer = (state: ProjectState, action: ProjectAction): ProjectState => {
  switch (action.type) {
    case 'LOAD_PROJECTS':
      return {
        ...state,
        projects: action.payload,
      };
    case 'CREATE_PROJECT': {
      const newProject: Project = {
          id: Date.now().toString(),
          name: getProjectNameFromPrompt(action.payload.prompt),
          lastModified: Date.now(),
          status: 'draft',
          simulationState: {
              ...initialSimState,
              userPrompt: action.payload.prompt,
          }
      };
      return {
        ...state,
        projects: {
          ...state.projects,
          [newProject.id]: newProject,
        },
        activeProjectId: newProject.id,
        currentView: 'simulation',
      };
    }
    case 'DELETE_PROJECT': {
      const newProjects = { ...state.projects };
      delete newProjects[action.payload];
      return {
        ...state,
        projects: newProjects,
        activeProjectId: state.activeProjectId === action.payload ? null : state.activeProjectId,
        currentView: state.activeProjectId === action.payload ? 'dashboard' : state.currentView,
      };
    }
    case 'SET_ACTIVE_PROJECT':
        return {
            ...state,
            activeProjectId: action.payload,
            currentView: 'simulation',
        };
    case 'UPDATE_PROJECT_STATE': {
        const { projectId, newState } = action.payload;
        if (state.projects[projectId]) {
            const currentProject = state.projects[projectId];
            const updatedProject = {
                ...currentProject,
                simulationState: newState,
                lastModified: Date.now(),
                status: newState.isSimulating 
                    ? 'in-progress' 
                    : (newState.simulationSuccess 
                        ? 'completed' 
                        : (newState.error ? 'error' : currentProject.status)),
            };
            return {
                ...state,
                projects: {
                    ...state.projects,
                    [projectId]: updatedProject,
                },
            };
        }
        return state;
    }
    case 'SYNC_PROJECT': {
        const { projectId, project } = action.payload;
        // Ensure we don't accidentally revert to an older state if events arrive out of order.
        const existingTimestamp = state.projects[projectId]?.lastModified || 0;
        if (project.lastModified < existingTimestamp) {
            return state;
        }
        return {
            ...state,
            projects: {
                ...state.projects,
                [projectId]: project,
            },
        };
    }
    case 'GO_TO_DASHBOARD':
        return {
            ...state,
            activeProjectId: null,
            currentView: 'dashboard',
        };
    case 'SET_SELECTED_LOGO':
        return {
            ...state,
            selectedLogo: action.payload,
        };
    default:
      return state;
  }
};