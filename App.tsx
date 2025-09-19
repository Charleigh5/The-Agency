

import React from 'react';
import { useProject } from './state/ProjectContext';
import Dashboard from './views/Dashboard';
import SimulationWorkspace from './views/SimulationWorkspace';
import { SimulationProvider } from './state/SimulationProvider';
import { useSettings } from './state/SettingsProvider';

const ProviderWarning: React.FC = () => {
  const { isCurrentProviderConfigured, settings } = useSettings();
  if (isCurrentProviderConfigured) return null;

  const providerName = settings.provider.charAt(0).toUpperCase() + settings.provider.slice(1);

  return (
    <div className="bg-yellow-900/80 border-b-2 border-yellow-600 text-yellow-200 p-3 text-center text-sm shadow-lg backdrop-blur-sm shrink-0" role="alert">
      <div className="max-w-4xl mx-auto flex items-center justify-center gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
          <strong>Warning:</strong> The API key for <strong>{providerName}</strong> is not configured. The simulation will run using mock data. Please add your key in the settings.
        </div>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const { projectState } = useProject();
  const { currentView, activeProjectId, projects } = projectState;

  const activeProject = activeProjectId ? projects[activeProjectId] : null;

  return (
    <div className="h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black flex flex-col overflow-hidden">
      <ProviderWarning />
      {currentView === 'dashboard' || !activeProject ? (
        <Dashboard />
      ) : (
        <SimulationProvider
          initialProjectState={activeProject.simulationState}
        >
          <SimulationWorkspace />
        </SimulationProvider>
      )}
    </div>
  );
};

export default App;
