
import React from 'react';

interface MobilePanelProps {
    title: string;
    onClose: () => void;
    children: React.ReactNode;
}

const MobilePanel: React.FC<MobilePanelProps> = ({ title, onClose, children }) => {
    return (
        <div 
            className="fixed inset-0 bg-gray-900 z-50 flex flex-col md:hidden animate-fade-in-fast"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-panel-title"
        >
            <header className="flex-shrink-0 border-b-2 border-slate-700 flex items-center justify-between p-3 bg-slate-800">
                <h2 id="mobile-panel-title" className="text-lg font-bold text-white">{title}</h2>
                <button
                    onClick={onClose}
                    className="p-2 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors"
                    aria-label="Close panel"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </header>
            <div className="flex-1 min-h-0">
                {children}
            </div>
        </div>
    );
};

export default MobilePanel;
