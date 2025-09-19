

import React, { useState } from 'react';
import { useProject } from '../state/ProjectContext';
import type { LogoId } from '../types';
import { OrbitLogo, ShardsLogo, WeaveLogo, HexCoreLogo } from './Logos';
import SettingsModal from './SettingsModal';
import { useCollaboration } from '../state/CollaborationProvider';
import UserAvatars from './UserAvatars';

interface HeaderProps {
  projectName?: string;
}

const LOGOS: { id: LogoId; component: React.FC<{className?: string}>; title: string; description: string }[] = [
    { 
        id: 'orbit', 
        component: OrbitLogo, 
        title: 'Concept 1: The Agentic Orbit',
        description: 'A central goal with specialized agents orbiting it, each contributing independently yet cohesively.'
    },
    { 
        id: 'shards', 
        component: ShardsLogo, 
        title: 'Concept 2: The Converging Shards',
        description: 'Various pieces of context (shards) coming together to form a complete, coherent product.'
    },
    { 
        id: 'weave', 
        component: WeaveLogo, 
        title: 'Concept 3: The Process Weave',
        description: 'Interconnected development phases, woven together into a single, strong process.'
    },
    { 
        id: 'hexcore', 
        component: HexCoreLogo, 
        title: 'Concept 4: The Hex-Core Collective',
        description: 'A hive-like structure where agents work in a coordinated and modular collective.'
    },
];

const Header: React.FC<HeaderProps> = ({ projectName }) => {
  const { projectState, projectDispatch } = useProject();
  const { selectedLogo } = projectState;
  const [hoveredLogo, setHoveredLogo] = useState<LogoId | null>(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { presentUsers } = useCollaboration();

  const handleGoHome = () => {
    projectDispatch({ type: 'GO_TO_DASHBOARD' });
  };
  
  const SelectedLogoComponent = LOGOS.find(l => l.id === selectedLogo)?.component || OrbitLogo;

  return (
    <>
        <SettingsModal isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />
        <header className="flex justify-between items-center h-16 shrink-0">
            <div className="flex items-center gap-4">
                <div onClick={handleGoHome} className="flex items-center gap-3 cursor-pointer" title="Back to Dashboard">
                    {projectName ? (
                        <SelectedLogoComponent className="h-8 w-8 text-white" />
                    ) : (
                        <div className="flex items-center gap-1.5 p-1 bg-slate-800 border border-slate-700 rounded-lg">
                            {LOGOS.map(logo => {
                                const isSelected = selectedLogo === logo.id;
                                const isHovered = hoveredLogo === logo.id;
                                return (
                                    <div className="relative flex items-center" key={logo.id}>
                                        <button
                                            onMouseEnter={() => setHoveredLogo(logo.id)}
                                            onMouseLeave={() => setHoveredLogo(null)}
                                            onFocus={() => setHoveredLogo(logo.id)}
                                            onBlur={() => setHoveredLogo(null)}
                                            title={`${logo.title}: ${logo.description}`}
                                            onClick={(e) => {
                                                e.stopPropagation(); // prevent handleGoHome
                                                projectDispatch({ type: 'SET_SELECTED_LOGO', payload: logo.id });
                                            }}
                                            className={`p-1.5 rounded-md transition-all ${isSelected ? 'bg-cyan-500/20 ring-2 ring-cyan-400' : 'text-slate-400 hover:text-white hover:bg-slate-700'}`}
                                            aria-pressed={isSelected}
                                        >
                                            <logo.component className={`h-6 w-6 ${isSelected ? 'text-white' : ''}`} />
                                        </button>
                                        
                                        {/* Fly-out label for hovered, unselected item */}
                                        {!isSelected && isHovered && (
                                            <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 p-2 bg-slate-900 border border-slate-600 text-white text-xs rounded-md shadow-lg w-52 text-left z-30 animate-fade-in-fast" role="tooltip">
                                                <strong className="font-bold text-cyan-400">{logo.title}</strong>
                                                <p className="mt-1 text-slate-300 whitespace-normal">{logo.description}</p>
                                            </div>
                                        )}

                                        {/* Permanent label for selected item */}
                                        {isSelected && (
                                            <span className="ml-2 text-sm text-white font-semibold whitespace-nowrap animate-fade-in-fast">
                                                {logo.title.split(':')[1].trim()}
                                            </span>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                    <span className="text-xl font-bold text-white">Agentic SDLC</span>
                </div>
            </div>
            
            <div className="hidden md:flex items-center gap-2">
                {projectName && (
                    <>
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-400" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <h1 className="text-lg font-semibold text-slate-300 truncate" title={projectName}>
                            {projectName}
                        </h1>
                    </>
                )}
            </div>

            <div className="flex items-center gap-4">
                <UserAvatars users={presentUsers} />
                <button
                    onClick={() => setIsSettingsOpen(true)}
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                    title="Settings"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                </button>
                <button className="px-4 py-2 text-sm font-semibold bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all">
                    Publish
                </button>
                <button className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all">
                    Share
                </button>
            </div>
        </header>
    </>
  );
};

export default Header;