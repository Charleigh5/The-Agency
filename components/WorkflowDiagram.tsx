import React, { useRef, useState, useLayoutEffect, useCallback } from 'react';
import type { Agent, SDLCPhase } from '../types';
import AgentCard from './AgentCard';
import { useSimulation } from '../state/SimulationContext';

const phaseColors: Record<SDLCPhase, string> = {
  'Planning': 'border-blue-500/30 bg-blue-900/10 hover:border-blue-500/50',
  'Development': 'border-purple-500/30 bg-purple-900/10 hover:border-purple-500/50',
  'QA & Deployment': 'border-green-500/30 bg-green-900/10 hover:border-green-500/50',
};

const phaseTextColors: Record<SDLCPhase, string> = {
  'Planning': 'text-blue-400',
  'Development': 'text-purple-400',
  'QA & Deployment': 'text-green-400',
};

const phaseOrder: SDLCPhase[] = ['Planning', 'Development', 'QA & Deployment'];

const WorkflowDiagram: React.FC = () => {
  const { state: simulationState, dispatch } = useSimulation();
  const { selectedAgent, agents, currentAgentId, currentActivityLog } = simulationState;

  const [draggedAgentInfo, setDraggedAgentInfo] = useState<{ id: string; phase: SDLCPhase } | null>(null);
  const [dragOverAgentId, setDragOverAgentId] = useState<string | null>(null);
  const [lines, setLines] = useState<{ key: string; path: string }[]>([]);
  const diagramRef = useRef<HTMLDivElement>(null);

  const [expandedPhases, setExpandedPhases] = useState<Record<SDLCPhase, boolean>>({
    'Planning': true,
    'Development': true,
    'QA & Deployment': true,
  });

  const calculateLines = useCallback(() => {
    if (!diagramRef.current) return;

    const newLines: { key: string; path: string }[] = [];
    const containerRect = diagramRef.current.getBoundingClientRect();

    agents.forEach(agent => {
      if (!agent.dependencies || agent.dependencies.length === 0) return;

      const toEl = document.getElementById(`agent-${agent.id}`);
      if (!toEl) return;

      const toRect = toEl.getBoundingClientRect();
      // If the element is not visible (e.g., in a collapsed phase), its dimensions will be 0.
      if (toRect.width === 0 && toRect.height === 0) return;

      const toX = (toRect.left - containerRect.left) + toRect.width / 2;
      const toY = (toRect.top - containerRect.top);

      agent.dependencies.forEach(depId => {
        const fromEl = document.getElementById(`agent-${depId}`);
        if (!fromEl) return;
        
        const fromRect = fromEl.getBoundingClientRect();
        if (fromRect.width === 0 && fromRect.height === 0) return;

        const fromX = (fromRect.left - containerRect.left) + fromRect.width / 2;
        const fromY = (fromRect.top - containerRect.top) + fromRect.height;
        
        const startY = fromY + 5; 
        const endY = toY - 15; // Offset for arrowhead

        const controlYOffset = Math.max(40, Math.abs(endY - startY) * 0.4);
        const path = `M ${fromX} ${startY} C ${fromX} ${startY + controlYOffset}, ${toX} ${endY - controlYOffset}, ${toX} ${endY}`;
        
        newLines.push({
          key: `${depId}-to-${agent.id}`,
          path: path,
        });
      });
    });

    setLines(newLines);
  }, [agents]);

  useLayoutEffect(() => {
    const timeoutId = setTimeout(calculateLines, 100); // Small delay for rendering

    const resizeObserver = new ResizeObserver(() => {
      calculateLines();
    });

    if (diagramRef.current) {
      resizeObserver.observe(diagramRef.current);
    }

    return () => {
      clearTimeout(timeoutId);
      if (diagramRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(diagramRef.current);
      }
    };
  }, [calculateLines]);


  const onSelectAgent = useCallback((agent: Agent) => {
      dispatch({ type: 'SELECT_AGENT', payload: agent });
  }, [dispatch]);
  
  const togglePhase = (phase: SDLCPhase) => {
    setExpandedPhases(prev => ({ ...prev, [phase]: !prev[phase] }));
    // Recalculate lines after the animation has had time to complete
    setTimeout(calculateLines, 500);
  };

  const groupedAgents = phaseOrder.reduce((acc, phase) => {
    const phaseAgents = agents.filter(agent => agent.phase === phase);
    if (phaseAgents.length > 0) {
      acc[phase] = phaseAgents;
    }
    return acc;
  }, {} as Record<SDLCPhase, Agent[]>);

  const getSimulationStatus = (agentId: string) => {
    if (simulationState.agentErrors[agentId]) return 'error';
    if (simulationState.currentAgentId === agentId) return 'processing';
    if (simulationState.completedAgentIds.includes(agentId)) return 'completed';
    if (simulationState.isSimulating) return 'pending';
    return 'idle';
  };

  const handleDragStart = (e: React.DragEvent, agent: Agent) => {
    setDraggedAgentInfo({ id: agent.id, phase: agent.phase });
    e.dataTransfer.setData('agentId', agent.id);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragEnd = () => {
    setDraggedAgentInfo(null);
    setDragOverAgentId(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  const handleDragEnter = (e: React.DragEvent, targetAgentId: string) => {
    e.preventDefault();
    const targetAgent = agents.find(a => a.id === targetAgentId);
    if (draggedAgentInfo && targetAgent && draggedAgentInfo.id !== targetAgentId && draggedAgentInfo.phase === targetAgent.phase) {
      setDragOverAgentId(targetAgentId);
    }
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverAgentId(null);
  };

  const handleDrop = (e: React.DragEvent, droppedOnAgent: Agent) => {
    e.preventDefault();
    setDragOverAgentId(null);
    if (!draggedAgentInfo || draggedAgentInfo.phase !== droppedOnAgent.phase) {
      return;
    }
    const draggedId = e.dataTransfer.getData('agentId');
    if (draggedId && draggedId !== droppedOnAgent.id) {
      dispatch({ type: 'REORDER_AGENTS', payload: { draggedId, droppedOnId: droppedOnAgent.id } });
    }
    setDraggedAgentInfo(null);
  };

  return (
    <div ref={diagramRef} className="p-4 h-full overflow-y-auto relative">
       <svg
        className="absolute top-0 left-0 w-full h-full pointer-events-none z-0"
        aria-hidden="true"
      >
        <defs>
          <marker
            id="arrowhead"
            markerWidth="6"
            markerHeight="4"
            refX="5"
            refY="2"
            orient="auto"
          >
            <polygon points="0 0, 6 2, 0 4" fill="rgba(74, 222, 128, 0.6)" />
          </marker>
        </defs>
        <g>
          {lines.map(({ key, path }) => (
            <path
              key={key}
              d={path}
              stroke="rgba(74, 222, 128, 0.4)"
              strokeWidth="2.5"
              fill="none"
              markerEnd="url(#arrowhead)"
              strokeDasharray="6 6"
              className="dependency-line"
            />
          ))}
        </g>
      </svg>
      <style>{`
        .dependency-line {
          animation: dash 1s linear infinite;
        }
        @keyframes dash {
          to {
            stroke-dashoffset: -24;
          }
        }
      `}</style>
      <div className="flex flex-col items-start justify-center gap-8 relative z-10">
        {phaseOrder.map((phase) => {
          if (!groupedAgents[phase]) return null;
          const isExpanded = expandedPhases[phase];
          return (
            <div key={phase} className={`p-4 w-full border-2 ${phaseColors[phase]} rounded-xl transition-all duration-300`}>
                <button
                    onClick={() => togglePhase(phase)}
                    className="w-full flex justify-between items-center text-left"
                    aria-expanded={isExpanded}
                    aria-controls={`phase-content-${phase}`}
                >
                    <h2 className={`text-2xl font-bold ${phaseTextColors[phase]}`}>{phase}</h2>
                    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 text-slate-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                </button>
              <div
                id={`phase-content-${phase}`}
                className={`transition-all duration-500 ease-in-out grid ${isExpanded ? 'grid-rows-[1fr] opacity-100 mt-6' : 'grid-rows-[0fr] opacity-0 mt-0'}`}
              >
                <div className="overflow-hidden">
                    <div className="flex flex-row flex-wrap items-stretch justify-center gap-6">
                        {groupedAgents[phase].map((agent) => (
                        <AgentCard
                            key={agent.id}
                            agent={agent}
                            isSelected={selectedAgent?.id === agent.id}
                            onSelect={onSelectAgent}
                            simulationStatus={getSimulationStatus(agent.id)}
                            progress={currentAgentId === agent.id ? simulationState.agentProgress : undefined}
                            error={simulationState.agentErrors[agent.id]}
                            onDragStart={(e) => handleDragStart(e, agent)}
                            onDragEnd={handleDragEnd}
                            onDragOver={handleDragOver}
                            onDrop={(e) => handleDrop(e, agent)}
                            onDragEnter={(e) => handleDragEnter(e, agent.id)}
                            onDragLeave={handleDragLeave}
                            isBeingDragged={draggedAgentInfo?.id === agent.id}
                            isDragOver={!!draggedAgentInfo && dragOverAgentId === agent.id && draggedAgentInfo.id !== agent.id}
                            activityLog={currentAgentId === agent.id ? currentActivityLog : undefined}
                        />
                        ))}
                    </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WorkflowDiagram;
