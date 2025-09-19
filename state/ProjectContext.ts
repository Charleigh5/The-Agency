

import React, { createContext, useContext } from 'react';
import type { ProjectState, ProjectAction, SimulationState } from '../types';

interface ProjectContextProps {
  projectState: ProjectState;
  projectDispatch: React.Dispatch<ProjectAction>;
  updateActiveProjectState: (newState: SimulationState) => void;
}

const ProjectContext = createContext<ProjectContextProps | undefined>(undefined);

export const useProject = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
};

export default ProjectContext;
