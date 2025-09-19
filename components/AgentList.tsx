import React, { useState } from 'react';
import { useSimulation } from '../state/SimulationContext';
import type { Agent, SDLCPhase } from '../types';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';

type SimulationStatus = 'idle' | 'pending' | 'processing' | 'completed' | 'error';

const phaseTextColors: Record<SDLCPhase, string> = {
  'Planning': 'text-blue-400',
  'Development': 'text-purple-400',
  'QA & Deployment': 'text-green-400',
};

const phaseOrder: SDLCPhase[] = ['Planning', 'Development', 'QA & Deployment'];

const StatusIndicator: React.FC<{ status: SimulationStatus }> = ({ status }) => {
    let color = 'bg-slate-500'; // idle
    switch(status) {
        case 'pending':
            color = 'bg-slate-500 animate-pulse';
            break;
        case 'processing':
            color = 'bg-yellow-400 animate-pulse';
            break;
        case 'completed':
            color = 'bg-green-400';
            break;
        case 'error':
            color = 'bg-red-500';
            break;
    }
    return <div className={`w-2.5 h-2.5 rounded-full transition-colors ${color}`} title={`Status: ${status}`} />;
};

const AgentListItem: React.FC<{
  agent: Agent;
  status: SimulationStatus;
  isSelected: boolean;
  onSelect: () => void;
}> = ({ agent, status, isSelected, onSelect }) => {
  const Icon = AGENT_ICONS[agent.id] || DefaultIcon;
  
  const selectedClasses = isSelected ? 'bg-slate-700/80 border-cyan-400' : 'border-transparent hover:bg-slate-700/50';

  return (
    <button
      onClick={onSelect}
      className={`w-full flex items-center gap-4 p-3 rounded-lg text-left transition-all duration-200 border ${selectedClasses}`}
      aria-pressed={isSelected}
    >
      <Icon className="w-8 h-8 flex-shrink-0 text-cyan-400" />
      <div className="flex-1 min-w-0">
        <p className="font-bold text-white truncate">{agent.name}</p>
        <p className="text-xs text-gray-400 truncate">{agent.role}</p>
      </div>
      <StatusIndicator status={status} />
    </button>
  );
};

const AgentList: React.FC = () => {
  const { state, dispatch } = useSimulation();
  const [expandedPhases, setExpandedPhases] = useState<Record<SDLCPhase, boolean>>({
    'Planning': true,
    'Development': true,
    'QA & Deployment': true,
  });

  const togglePhase = (phase: SDLCPhase) => {
    setExpandedPhases(prev => ({
      ...prev,
      [phase]: !prev[phase],
    }));
  };

  const getSimulationStatus = (agentId: string): SimulationStatus => {
    if (state.agentErrors[agentId]) return 'error';
    if (state.currentAgentId === agentId) return 'processing';
    if (state.completedAgentIds.includes(agentId)) return 'completed';
    if (state.isSimulating) return 'pending';
    return 'idle';
  };

  const groupedAgents = phaseOrder.reduce((acc, phase) => {
    const phaseAgents = state.agents.filter(agent => agent.phase === phase);
    if (phaseAgents.length > 0) {
      acc[phase] = phaseAgents;
    }
    return acc;
  }, {} as Record<SDLCPhase, Agent[]>);

  const handleSelect = (agent: Agent) => {
    dispatch({ type: 'SELECT_AGENT', payload: agent });
  };
  
  return (
    <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl flex flex-col">
      <header className="flex-shrink-0 p-4 border-b border-slate-700">
        <h2 className="text-xl font-bold text-white text-center">Agent Roster</h2>
      </header>
      <div className="flex-1 overflow-y-auto p-2 space-y-2">
        {phaseOrder.map(phase => {
          if (!groupedAgents[phase]) return null;
          const isExpanded = expandedPhases[phase];
          return (
            <div key={phase}>
                <button
                    onClick={() => togglePhase(phase)}
                    className="w-full flex justify-between items-center p-2 rounded-md hover:bg-slate-700/30 transition-colors"
                    aria-expanded={isExpanded}
                >
                    <span className={`text-sm font-bold tracking-wider uppercase ${phaseTextColors[phase]}`}>
                        {phase}
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-0' : '-rotate-90'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
              <div className={`overflow-hidden transition-all duration-500 ease-in-out ${isExpanded ? 'max-h-[1000px]' : 'max-h-0'}`}>
                <div className="space-y-1 pt-1">
                  {groupedAgents[phase].map(agent => (
                    <AgentListItem
                      key={agent.id}
                      agent={agent}
                      status={getSimulationStatus(agent.id)}
                      isSelected={state.selectedAgent?.id === agent.id}
                      onSelect={() => handleSelect(agent)}
                    />
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AgentList;