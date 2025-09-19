

import React, { useReducer, useMemo, useEffect } from 'react';
import SimulationContext from './SimulationContext';
import { simulationReducer } from './simulationReducer';
import type { SimulationState } from '../types';
import { useProject } from './ProjectContext';

interface SimulationProviderProps {
  children: React.ReactNode;
  initialProjectState: SimulationState;
}

export const SimulationProvider: React.FC<SimulationProviderProps> = ({ children, initialProjectState }) => {
  const { updateActiveProjectState } = useProject();
  const [state, dispatch] = useReducer(simulationReducer, initialProjectState);

  // Load the initial state when the project changes
  useEffect(() => {
    dispatch({ type: 'SET_STATE', payload: initialProjectState });
  }, [initialProjectState]);

  // Notify the parent ProjectProvider whenever the simulation state changes
  useEffect(() => {
    updateActiveProjectState(state);
  }, [state, updateActiveProjectState]);


  const contextValue = useMemo(() => ({
    state,
    dispatch,
  }), [state]);

  return (
    <SimulationContext.Provider value={contextValue}>
      {children}
    </SimulationContext.Provider>
  );
};