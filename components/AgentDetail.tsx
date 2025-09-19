
import React, { useState, useEffect, useMemo } from 'react';
import type { Agent, UserAnnotation, Subtask, Action } from '../types';
import { useSimulation } from '../state/SimulationContext';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';
import WorkspaceTab from './WorkspaceTab';
import AgentConfigurationTab from './AgentConfigurationTab';

declare const marked: {
  parse(markdown: string): string;
};

interface AgentDetailProps {
  agent: Agent;
  annotations: Partial<UserAnnotation>;
  dispatch: React.Dispatch<Action>;
}

type ActiveTab = 'config' | 'workspace';

const AgentDetail: React.FC<AgentDetailProps> = ({ agent, annotations, dispatch }) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('config');

  const { state } = useSimulation();

  const Icon = AGENT_ICONS[agent.id] || DefaultIcon;
  
  const agentError = state.agentErrors[agent.id];

  // Reset state when the agent changes
  useEffect(() => {
    setActiveTab('config');
  }, [agent.id]);
  
  return (
    <div className="h-full flex flex-col">
        <header className="flex-shrink-0 p-4 border-b border-slate-700">
            <div className="flex items-center gap-4">
                <Icon className="w-12 h-12 text-cyan-400 flex-shrink-0" />
                <div className="flex-1">
                    <h2 className="text-xl font-extrabold text-white">{agent.name}</h2>
                    <p className="text-md text-cyan-300">{agent.role}</p>
                </div>
            </div>
        </header>
        
        <div className="flex-shrink-0 border-b border-slate-700">
            <nav className="flex gap-4 px-4">
                <button 
                    onClick={() => setActiveTab('config')}
                    className={`py-3 px-1 text-sm font-medium transition-colors ${activeTab === 'config' ? 'text-white border-b-2 border-cyan-400' : 'text-slate-400 hover:text-white'}`}
                >
                    Configuration
                </button>
                <button 
                    onClick={() => setActiveTab('workspace')}
                    className={`py-3 px-1 text-sm font-medium transition-colors ${activeTab === 'workspace' ? 'text-white border-b-2 border-cyan-400' : 'text-slate-400 hover:text-white'}`}
                >
                    Workspace
                </button>
            </nav>
        </div>
        
        <div className="flex-1 overflow-y-auto">
        {agentError && (
          <div className="mb-6 p-4 bg-red-900/50 border-2 border-red-500/60 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold text-red-300 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Execution Error
            </h3>
            <pre className="mt-2 text-sm text-red-200 whitespace-pre-wrap font-mono bg-red-900/30 p-3 rounded-md max-h-60 overflow-y-auto">
              {agentError}
            </pre>
          </div>
        )}
        {activeTab === 'config' && (
            <AgentConfigurationTab agent={agent} />
        )}
        {activeTab === 'workspace' && (
            <WorkspaceTab agentId={agent.id} annotations={annotations} dispatch={dispatch} />
        )}
      </div>
    </div>
  );
};

export default AgentDetail;
