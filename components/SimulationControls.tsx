import React from 'react';
import { useSimulation } from '../state/SimulationContext';
import { useSimulationEngine } from '../hooks/useSimulationEngine';

const SimulationControls: React.FC = () => {
  const { state, dispatch } = useSimulation();
  const { runSimulation } = useSimulationEngine();
  const { isSimulating, userPrompt } = state;

  const handleStart = () => {
    if (userPrompt) {
      runSimulation(userPrompt);
    }
  };

  const handleReset = () => {
    dispatch({ type: 'RESET_SIMULATION' });
  };

  return (
    <div className="flex justify-center gap-4">
      <button
        onClick={isSimulating ? handleReset : handleStart}
        disabled={!userPrompt && !isSimulating}
        className={`px-6 py-2 w-40 font-bold rounded-lg shadow-md transition-all duration-300 transform active:scale-95 flex items-center justify-center
          ${isSimulating
            ? 'bg-red-600 hover:bg-red-700 text-white'
            : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white'
          }
          ${!userPrompt && !isSimulating ? 'opacity-50 cursor-not-allowed' : ''}
        `}
      >
        {isSimulating ? 'Stop & Reset' : 'Start Simulation'}
      </button>
    </div>
  );
};

export default SimulationControls;
