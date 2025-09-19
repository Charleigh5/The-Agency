
import React, { useEffect, useRef } from 'react';
import { useSimulation } from '../state/SimulationContext';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';
import type { ActivityLogEntry } from '../types';

// Sub-component for a status message
const StatusEntry: React.FC<{ entry: Extract<ActivityLogEntry, {type: 'status'}> }> = ({ entry }) => {
    const isPreparing = entry.message.toLowerCase().startsWith('preparing');
    const isCompleted = entry.message.toLowerCase().startsWith('search completed');
    return (
        <div className="flex items-start gap-3 activity-log-item text-sm">
            <div className="mt-1 flex-shrink-0 h-4 w-4 flex items-center justify-center">
                {isPreparing ? (
                    <svg className="h-4 w-4 animate-spin text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                ) : (
                    <div className={`h-2.5 w-2.5 rounded-full ${isCompleted ? 'bg-green-500' : 'bg-slate-600'}`} />
                )}
            </div>
            <p className="flex-1 text-slate-300">{entry.message}</p>
        </div>
    );
};

// Sub-component for a search operation
const SearchEntry: React.FC<{ entry: Extract<ActivityLogEntry, {type: 'search'}> }> = ({ entry }) => (
    <div className="activity-log-item text-sm">
        <div className="flex items-start gap-3">
            <div className="mt-1 flex-shrink-0 h-4 w-4 flex items-center justify-center">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                 </svg>
            </div>
            <p className="flex-1 text-slate-300">Searching: <span className="text-white">{entry.query}</span></p>
            <span className="flex-shrink-0 bg-slate-700 text-cyan-300 text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">{entry.results.length}</span>
        </div>
        <div className="ml-7 mt-2 pl-3.5 border-l-2 border-slate-700 space-y-2">
            {entry.results.map((result, index) => (
                <a key={index} href={result.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 p-1.5 rounded-md hover:bg-slate-700/50 transition-colors group">
                    <img src={`https://www.google.com/s2/favicons?domain=${result.domain}&sz=16`} alt="" className="w-4 h-4 rounded-sm flex-shrink-0"/>
                    <span className="text-slate-400 group-hover:text-cyan-300 truncate">{result.title}</span>
                    <span className="text-xs text-slate-500 ml-auto flex-shrink-0">{result.domain}</span>
                </a>
            ))}
        </div>
    </div>
);

// Sub-component for a file operation
const FileEntry: React.FC<{ entry: Extract<ActivityLogEntry, {type: 'file'}> }> = ({ entry }) => (
    <div className="activity-log-item text-sm">
        <div className="flex items-start gap-3">
            <div className="mt-1 flex-shrink-0 h-4 w-4 flex items-center justify-center">
                 <div className="h-2.5 w-2.5 rounded-full bg-slate-600" />
            </div>
             <p className="flex-1 text-slate-300">I'm going to write the entire content of <span className="text-white font-mono">{entry.path}</span></p>
        </div>
         <div className="ml-7 mt-2">
            <button className="flex items-center gap-2 w-full text-left p-2 rounded-md bg-slate-700/50 border border-slate-600 hover:bg-slate-700 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-slate-300">Write file</span>
                <span className="text-white font-mono truncate">{entry.path}</span>
            </button>
        </div>
    </div>
);

interface GlobalActivityLogProps {
  isModal?: boolean;
}

const GlobalActivityLog: React.FC<GlobalActivityLogProps> = ({ isModal = false }) => {
  const { state } = useSimulation();
  const { activityLog, isSimulating, currentAgentId, agents } = state;
  const logEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activityLog]);

  const currentAgent = agents.find(a => a.id === currentAgentId);

  const renderLogEntry = (entry: ActivityLogEntry, index: number) => {
    switch (entry.type) {
      case 'status':
        return <StatusEntry key={index} entry={entry} />;
      case 'search':
        return <SearchEntry key={index} entry={entry} />;
      case 'file':
        return <FileEntry key={index} entry={entry} />;
      default:
        return null;
    }
  };

  const containerClasses = isModal
    ? "h-full flex flex-col bg-slate-900"
    : "h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden";

  return (
    <div className={containerClasses}>
       {!isModal && (
        <header className="flex-shrink-0 p-3 border-b-2 border-slate-700/50 bg-slate-900/40">
            <h2 className="text-lg font-bold text-white text-center">Activity Log</h2>
        </header>
      )}

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {activityLog.map(renderLogEntry)}
        <div ref={logEndRef} />
      </div>

      {!isModal && (
        <footer className="flex-shrink-0 p-2 border-t-2 border-slate-700/50 bg-slate-900/40">
            <div className="flex items-center gap-2 px-2 py-1.5">
            <button className="p-1 text-slate-400 hover:text-white">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                </svg>
            </button>
            <div className="flex-1">
                {isSimulating ? (
                <div className="flex items-center gap-2 text-sm text-yellow-300 animate-pulse">
                    {currentAgent ? (
                        <>
                        {React.createElement(AGENT_ICONS[currentAgent.id] || DefaultIcon, { className: 'h-4 w-4' })}
                        <span>{currentAgent.name} is thinking...</span>
                        </>
                    ) : (
                        <span>Preparing for the next step...</span>
                    )}
                </div>
                ) : (
                    <span className="text-sm text-slate-500">Simulation idle.</span>
                )}
            </div>
            <button className="p-1.5 text-slate-400 hover:text-white bg-slate-700/50 rounded-md">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
        </footer>
      )}
    </div>
  );
};

export default GlobalActivityLog;
