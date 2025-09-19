

import React, { createContext, useContext } from 'react';
import type { SimulationState, Action } from '../types';

interface SimulationContextProps {
  state: SimulationState;
  dispatch: React.Dispatch<Action>;
}

const SimulationContext = createContext<SimulationContextProps | undefined>(undefined);

export const useSimulation = () => {
  const context = useContext(SimulationContext);
  if (context === undefined) {
    throw new Error('useSimulation must be used within a SimulationProvider');
  }
  return context;
};

export default SimulationContext;