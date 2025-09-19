
import React, { useState, useMemo } from 'react';
import { useSimulation } from '../state/SimulationContext';
import EmptyStatePanel from './EmptyStatePanel';
import DiffViewer from './DiffViewer';
import type { Agent } from '../types';

const CompareModeView: React.FC = () => {
    const { state } = useSimulation();
    const { generatedArtifacts, agents } = state;

    const completedAgentsWithArtifacts = useMemo(() => {
        return agents.filter(agent => generatedArtifacts[agent.id]);
    }, [agents, generatedArtifacts]);

    const [leftAgentId, setLeftAgentId] = useState<string>('');
    const [rightAgentId, setRightAgentId] = useState<string>('');

    const leftArtifact = generatedArtifacts[leftAgentId];
    const rightArtifact = generatedArtifacts[rightAgentId];
    
    const leftAgent = agents.find(a => a.id === leftAgentId);
    const rightAgent = agents.find(a => a.id === rightAgentId);

    const canCompare = leftArtifact && rightArtifact && leftAgent && rightAgent;

    const renderSelector = (
        selectedValue: string,
        onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void,
        id: string,
        label: string
    ) => (
        <div className="flex-1">
            <label htmlFor={id} className="block text-sm font-medium text-slate-300 mb-1">
                {label}
            </label>
            <select
                id={id}
                value={selectedValue}
                onChange={onChange}
                className="w-full p-2 bg-slate-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
            >
                <option value="" disabled>-- Select an agent's output --</option>
                {completedAgentsWithArtifacts.map(agent => (
                    <option key={agent.id} value={agent.id}>{agent.name}</option>
                ))}
            </select>
        </div>
    );

    if (completedAgentsWithArtifacts.length < 1) {
         return (
            <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <EmptyStatePanel message="At least one artifact is needed for Compare Mode. Run a simulation first." />
            </div>
         );
    }

    return (
        <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            <header className="flex-shrink-0 p-4 border-b-2 border-slate-700 flex flex-col sm:flex-row items-center gap-4">
                {renderSelector(leftAgentId, e => setLeftAgentId(e.target.value), 'left-selector', 'Left Panel')}
                <div className="text-slate-400 font-bold text-xl p-2 hidden sm:block">vs</div>
                {renderSelector(rightAgentId, e => setRightAgentId(e.target.value), 'right-selector', 'Right Panel')}
            </header>
            <main className="flex-1 min-w-0">
                {canCompare ? (
                     <DiffViewer 
                        inputContext={leftArtifact.content} 
                        outputArtifact={rightArtifact.content}
                        leftTitle={`${leftAgent.name} - Artifact`}
                        rightTitle={`${rightAgent.name} - Artifact`}
                     />
                ) : (
                    <EmptyStatePanel message="Select two artifacts from the dropdowns above to compare their contents side-by-side." />
                )}
            </main>
        </div>
    );
};

export default CompareModeView;
