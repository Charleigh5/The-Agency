
import React from 'react';
import { FileIcon, TerminalIcon, FolderOpenIcon } from './IconComponents';

export type MobileView = 'explorer' | 'log' | 'artifact';

interface MobileToolbarProps {
  activeView: MobileView;
  onViewChange: (view: MobileView) => void;
}

const MobileToolbar: React.FC<MobileToolbarProps> = ({ activeView, onViewChange }) => {
    const buttons: { view: MobileView; label: string; icon: React.FC<{className?: string}> }[] = [
        { view: 'explorer', label: 'Files', icon: FolderOpenIcon },
        { view: 'log', label: 'Activity', icon: TerminalIcon },
        { view: 'artifact', label: 'Artifact', icon: FileIcon },
    ];

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-900/80 backdrop-blur-sm border-t border-slate-700 z-40 md:hidden">
            <nav className="flex justify-around items-center h-16">
                {buttons.map(({ view, label, icon: Icon }) => {
                    const isActive = activeView === view;
                    return (
                        <button
                            key={view}
                            onClick={() => onViewChange(view)}
                            className={`flex flex-col items-center justify-center gap-1 text-xs w-full h-full transition-colors ${
                                isActive ? 'text-cyan-400' : 'text-slate-400 hover:text-white'
                            }`}
                            aria-pressed={isActive}
                            aria-label={`Switch to ${label} view`}
                        >
                            <Icon className="h-6 w-6" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </nav>
        </div>
    );
};

export default MobileToolbar;
