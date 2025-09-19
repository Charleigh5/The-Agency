
import React, { useEffect, useState } from 'react';
import type { Agent } from '../types';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';

type SimulationStatus = 'idle' | 'pending' | 'processing' | 'completed' | 'error';

const Typewriter: React.FC<{ text: string }> = ({ text }) => {
    const [displayedText, setDisplayedText] = useState('');
    useEffect(() => {
        setDisplayedText('');
        if (text) {
            let i = 0;
            const intervalId = setInterval(() => {
                i++;
                setDisplayedText(text.slice(0, i));
                if (i >= text.length) {
                    clearInterval(intervalId);
                }
            }, 25); // typing speed
            return () => clearInterval(intervalId);
        }
    }, [text]);

    return <span>{displayedText}</span>;
};


interface AgentCardProps {
  agent: Agent;
  isSelected: boolean;
  onSelect: (agent: Agent) => void;
  simulationStatus: SimulationStatus;
  progress?: number;
  error?: string | null;
  onDragStart: (e: React.DragEvent) => void;
  onDragEnd: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDrop: (e: React.DragEvent) => void;
  onDragEnter: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  isBeingDragged: boolean;
  isDragOver: boolean;
  activityLog?: string[];
}

const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  isSelected,
  onSelect,
  simulationStatus,
  progress,
  error,
  onDragStart,
  onDragEnd,
  onDragOver,
  onDrop,
  onDragEnter,
  onDragLeave,
  isBeingDragged,
  isDragOver,
  activityLog,
}) => {
    const Icon = AGENT_ICONS[agent.id] || DefaultIcon;
    const latestActivity = activityLog && activityLog.length > 0 ? activityLog[activityLog.length - 1] : '';

    const statusStyles = {
        idle: { bg: 'bg-slate-800/50', border: 'border-slate-700/80', hover: 'hover:border-cyan-500' },
        pending: { bg: 'bg-slate-800/50', border: 'border-slate-700/80', hover: 'hover:border-cyan-500' },
        processing: { bg: 'bg-yellow-900/20', border: 'border-yellow-500/50 ring-2 ring-yellow-500/30 animate-pulse', hover: 'hover:border-yellow-400' },
        completed: { bg: 'bg-green-900/20', border: 'border-green-500/50', hover: 'hover:border-green-400' },
        error: { bg: 'bg-red-900/20', border: 'border-red-500/50', hover: 'hover:border-red-400' },
    };

    const currentStyles = statusStyles[simulationStatus];
    const isDraggable = simulationStatus === 'idle';

    return (
        <div
            id={`agent-${agent.id}`}
            draggable={isDraggable}
            onDragStart={isDraggable ? onDragStart : undefined}
            onDragEnd={isDraggable ? onDragEnd : undefined}
            onDragOver={isDraggable ? onDragOver : undefined}
            onDrop={isDraggable ? onDrop : undefined}
            onDragEnter={isDraggable ? onDragEnter : undefined}
            onDragLeave={isDraggable ? onDragLeave : undefined}
            className={`
                w-72 h-auto flex flex-col p-4 rounded-xl border-2 transition-all duration-300 transform
                ${currentStyles.bg} ${currentStyles.border} ${currentStyles.hover}
                ${isSelected ? '!border-cyan-400 ring-2 ring-cyan-400/50' : ''}
                ${isBeingDragged ? 'opacity-30 scale-95' : 'opacity-100'}
                ${isDragOver ? 'ring-4 ring-blue-500 border-blue-500' : ''}
                ${isDraggable ? 'cursor-grab' : 'cursor-default'}
            `}
        >
            <div className="flex items-start gap-4 mb-3">
                <Icon className="w-12 h-12 flex-shrink-0 text-cyan-400" />
                <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-bold text-white truncate">{agent.name}</h3>
                    <p className="text-sm text-cyan-300 truncate">{agent.detailedRole}</p>
                </div>
            </div>
            
            <p className="text-xs text-gray-400 flex-grow mb-3 min-h-[48px]">
                {agent.description}
            </p>

            <div className="min-h-[40px] text-xs text-slate-300 flex items-center">
                {simulationStatus === 'processing' && latestActivity && (
                    <div className="flex items-start gap-2 w-full">
                        <svg className="h-3 w-3 text-yellow-400 mt-0.5 flex-shrink-0 animate-pulse" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                           <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm-7-8a7 7 0 1114 0 7 7 0 01-14 0z" clipRule="evenodd" />
                        </svg>
                        <div className="flex-1">
                             <Typewriter text={latestActivity} />
                        </div>
                    </div>
                )}
                {simulationStatus === 'completed' && (
                    <div className="flex items-center gap-2 text-green-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        <span>Task Complete</span>
                    </div>
                )}
                {simulationStatus === 'error' && error && (
                    <div className="flex-1 min-w-0">
                        <p className="font-bold text-red-400">Execution Failed</p>
                        <div className="mt-1 p-1.5 bg-red-900/40 rounded max-h-16 overflow-y-auto">
                            <p className="text-red-300 text-xs font-mono whitespace-pre-wrap break-all">
                                {error}
                            </p>
                        </div>
                    </div>
                )}
                {(simulationStatus === 'idle' || simulationStatus === 'pending') && (
                     <span className="text-slate-500">Waiting for simulation...</span>
                )}
            </div>
            
            {(simulationStatus === 'completed' || simulationStatus === 'error') && (
                <div className="mt-4 pt-3 border-t-2 border-slate-700/50">
                    <button
                        onClick={() => onSelect(agent)}
                        className="w-full text-center px-3 py-1.5 text-sm font-semibold bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
                    >
                         {simulationStatus === 'error' ? 'View Full Context' : 'View Details'}
                    </button>
                </div>
            )}
        </div>
    );
};

export default AgentCard;
