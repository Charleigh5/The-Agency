import React, { useMemo, useEffect } from 'react';
import { useSimulation } from '../state/SimulationContext';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';

interface KnowledgeBaseViewerProps {
    isOpen: boolean;
    onClose: () => void;
}

const KnowledgeBaseViewer: React.FC<KnowledgeBaseViewerProps> = ({ isOpen, onClose }) => {
    const { state } = useSimulation();
    const { agents } = state;

    // Memoize the calculation of the aggregated knowledge base
    const knowledgeMap = useMemo(() => {
        const map = new Map<string, string[]>(); // Map<knowledge item, agent IDs[]>
        agents.forEach(agent => {
            agent.knowledgeBase.forEach(item => {
                if (!map.has(item)) {
                    map.set(item, []);
                }
                // Push agent ID if it's not already there for this item
                const agentIds = map.get(item)!;
                if (!agentIds.includes(agent.id)) {
                    agentIds.push(agent.id);
                }
            });
        });
        // Sort the map by knowledge item string for consistent ordering
        return new Map([...map.entries()].sort());
    }, [agents]);

    // Handle Escape key to close the modal
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        if (isOpen) {
            window.addEventListener('keydown', handleKeyDown);
        }

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);

    if (!isOpen) {
        return null;
    }
    
    // Sort agents within each knowledge item by their original order
    const getSortedAgentIds = (agentIds: string[]) => {
        return agentIds.slice().sort((a, b) => {
            const indexA = agents.findIndex(agent => agent.id === a);
            const indexB = agents.findIndex(agent => agent.id === b);
            return indexA - indexB;
        });
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm transition-opacity duration-300 animate-fade-in" 
            aria-labelledby="knowledge-base-title" 
            role="dialog" 
            aria-modal="true"
            onClick={onClose}
        >
            <style>{`
                @keyframes fade-in {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                .animate-fade-in { animation: fade-in 0.3s ease-out; }
            `}</style>
            <div 
                className="bg-slate-900/80 border-2 border-slate-700 rounded-2xl shadow-2xl w-full max-w-3xl h-[80vh] flex flex-col overflow-hidden"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b-2 border-slate-700 flex-shrink-0">
                    <h2 id="knowledge-base-title" className="text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-indigo-400 flex items-center gap-3">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path d="M12 14l9-5-9-5-9 5 9 5z" />
                            <path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-5.998 12.078 12.078 0 01.665-6.479L12 14z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6" />
                        </svg>
                        Global Knowledge Base
                    </h2>
                    <button 
                        onClick={onClose} 
                        className="text-gray-400 hover:text-white transition-colors"
                        aria-label="Close"
                    >
                        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </header>
                <div className="p-6 overflow-y-auto">
                    <p className="text-slate-400 mb-6 text-center">
                        This view aggregates the unique knowledge items from all agents, showing which agents possess each piece of information.
                    </p>
                    <div className="space-y-4">
                        {Array.from(knowledgeMap.entries()).map(([item, agentIds]) => {
                            const sortedAgentIds = getSortedAgentIds(agentIds);
                            return (
                                <div key={item} className="p-4 bg-slate-800/60 rounded-lg border border-slate-700/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <p className="flex-1 text-slate-200">{item}</p>
                                    <div className="flex items-center gap-2 flex-shrink-0 flex-wrap">
                                        <span className="text-xs text-slate-500 font-semibold mr-2">KNOWN BY:</span>
                                        {sortedAgentIds.map(agentId => {
                                            const agent = agents.find(a => a.id === agentId);
                                            const Icon = AGENT_ICONS[agentId] || DefaultIcon;
                                            return (
                                                <div key={agentId} className="group relative" title={agent?.name || 'Unknown Agent'}>
                                                    <Icon className="h-7 w-7 text-cyan-400 bg-slate-700 p-1 rounded-full"/>
                                                </div>
                                            );

                                        })}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default KnowledgeBaseViewer;
