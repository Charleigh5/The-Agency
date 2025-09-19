
import React, { useState, useRef, useEffect } from 'react';
import { useSimulation } from '../state/SimulationContext';
import type { ViewMode } from '../types';
import { PaletteIcon, DevIcon, ImageIcon, CompareIcon, CheckIcon } from './IconComponents';

const MODES: { id: ViewMode; label: string; icon: React.FC<{className?: string}> }[] = [
    { id: 'canvas', label: 'Canvas mode', icon: PaletteIcon },
    { id: 'dev', label: 'Dev mode', icon: DevIcon },
    { id: 'image', label: 'Image mode', icon: ImageIcon },
    { id: 'compare', label: 'Compare mode', icon: CompareIcon },
];

const ViewModeSwitcher: React.FC = () => {
    const { state, dispatch } = useSimulation();
    const { viewMode } = state;
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    const activeMode = MODES.find(m => m.id === viewMode) || MODES[0];
    const ActiveIcon = activeMode.icon;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectMode = (mode: ViewMode) => {
        dispatch({ type: 'SET_VIEW_MODE', payload: mode });
        setIsOpen(false);
    };

    return (
        <div ref={wrapperRef} className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="flex items-center gap-2 px-3 py-2 bg-slate-700/50 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all duration-200"
                aria-haspopup="true"
                aria-expanded={isOpen}
            >
                <ActiveIcon className="h-5 w-5" />
                <span className="font-semibold">{activeMode.label.split(' ')[0]}</span>
                <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>
            {isOpen && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-20 py-1">
                    <ul>
                        {MODES.map(mode => (
                            <li key={mode.id}>
                                <button
                                    onClick={() => handleSelectMode(mode.id)}
                                    className="w-full flex items-center gap-3 px-3 py-2 text-left text-slate-200 hover:bg-slate-700 transition-colors"
                                    role="menuitem"
                                >
                                    <mode.icon className="h-5 w-5" />
                                    <span className="flex-1">{mode.label}</span>
                                    {viewMode === mode.id && <CheckIcon className="h-4 w-4 text-cyan-400" />}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default ViewModeSwitcher;
