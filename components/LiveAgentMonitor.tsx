import React, { useMemo } from 'react';
import { useSimulation } from '../state/SimulationContext';
import AgentDetail from './AgentDetail';
import type { Agent, Artifact } from '../types';
import { CheckIcon } from './IconComponents';
import EmptyStatePanel from './EmptyStatePanel';

// For generating the downloadable file
const generateMarkdownDocumentation = (agent: Agent, artifact?: Artifact): string => {
    let doc = `# Operational Briefing: ${agent.name}\n\n`;
    doc += `**Role:** ${agent.role}\n`;
    doc += `**Phase:** ${agent.phase}\n\n`;
    doc += `## Description\n${agent.description}\n\n`;
    doc += `## Persona\n- ${agent.persona.join('\n- ')}\n\n`;
    doc += `## Rules & Directives\n- ${agent.rules.join('\n- ')}\n\n`;
    if (artifact) {
        doc += `## Final Generated Artifact\n\n`;
        doc += '```\n';
        doc += `${artifact.content}\n`;
        doc += '```\n';
    }
    return doc;
};

const LiveAgentMonitor: React.FC = () => {
    const { state, dispatch } = useSimulation();
    const {
        isSimulating,
        currentAgentId,
        currentTaskList,
        selectedAgent,
        generatedArtifacts,
        agents
    } = state;

    // The agent to display is either the one currently processing or the one manually selected.
    const agentInView = useMemo(() => {
        if (isSimulating && currentAgentId) {
            return agents.find(a => a.id === currentAgentId);
        }
        return selectedAgent;
    }, [isSimulating, currentAgentId, selectedAgent, agents]);

    const artifactForAgentInView = agentInView ? generatedArtifacts[agentInView.id] : undefined;

    const handleDownload = () => {
        if (!agentInView) return;
        const markdownContent = generateMarkdownDocumentation(agentInView, artifactForAgentInView);
        const blob = new Blob([markdownContent], { type: 'text/markdown;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${agentInView.id}_briefing.md`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    // Render the live task list
    if (isSimulating && currentAgentId && agentInView?.id === currentAgentId) {
        return (
            <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden p-4">
                <h3 className="text-lg font-bold text-white mb-2">Live Agent: <span className="text-yellow-300">{agentInView.name}</span></h3>
                <p className="text-sm text-slate-400 mb-4">Monitoring sub-task execution...</p>
                <div className="flex-1 overflow-y-auto space-y-2 pr-2">
                    {currentTaskList.map((task, index) => (
                        <div key={index} className="flex items-center gap-3 p-2 bg-slate-900/50 rounded-md activity-log-item">
                            <div className={`w-5 h-5 flex-shrink-0 rounded-full flex items-center justify-center transition-colors duration-300 ${task.completed ? 'bg-green-500' : 'bg-slate-700 border-2 border-slate-500'}`}>
                                {task.completed && <CheckIcon className="w-3 h-3 text-white" />}
                            </div>
                            <span className={`flex-1 text-sm ${task.completed ? 'text-slate-500 line-through' : 'text-slate-200'}`}>
                                {task.text}
                            </span>
                        </div>
                    ))}
                </div>
                 <div className="mt-4 flex-shrink-0">
                    <button
                        onClick={handleDownload}
                        disabled={!agentInView}
                        className="w-full px-4 py-2 bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Download Documentation
                    </button>
                </div>
            </div>
        );
    }
    
    // Render the agent detail view when idle
    if (agentInView) {
        const agentAnnotations = state.userAnnotations[agentInView.id] || {};
        return (
            <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <div className="flex-1 overflow-y-auto">
                     <AgentDetail agent={agentInView} annotations={agentAnnotations} dispatch={dispatch} />
                </div>
                <div className="p-4 flex-shrink-0 border-t border-slate-700 bg-slate-800/50">
                    <button
                        onClick={handleDownload}
                        disabled={!agentInView}
                        className="w-full px-4 py-2 bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                         Download Documentation
                    </button>
                </div>
            </div>
        );
    }
    
    // Render empty state if no agent is active or selected
    return (
        <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            <EmptyStatePanel message="Select an agent from the roster to view its details or see live progress during a simulation." />
        </div>
    );
};

export default LiveAgentMonitor;