
import React, { useEffect, useRef } from 'react';

interface ActivityFeedProps {
    log: string[];
    progress: number;
}

const ActivityFeed: React.FC<ActivityFeedProps> = ({ log, progress }) => {
    const feedEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [log]);
    
    return (
        <div className="p-4 sm:p-6 h-full flex flex-col bg-slate-900/50">
            <header className="flex-shrink-0 mb-4">
                <h2 className="text-2xl font-extrabold text-white flex items-center gap-3">
                    <svg className="h-7 w-7 text-yellow-400 animate-pulse" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Live Activity Feed
                </h2>
                <p className="text-md text-yellow-300">Monitoring agent's thought process...</p>
            </header>
            
            <div className="w-full bg-slate-700 rounded-full h-2.5 mb-4 overflow-hidden border border-slate-600">
                <div 
                    className="bg-gradient-to-r from-yellow-400 to-amber-500 h-2.5 rounded-full transition-all duration-300 ease-linear"
                    style={{ width: `${progress}%` }}
                    role="progressbar"
                    aria-valuenow={progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                ></div>
            </div>

            <div className="flex-1 bg-slate-900/70 border border-slate-700 rounded-lg p-4 overflow-y-auto">
                <div className="space-y-3">
                    {log.map((entry, index) => (
                        <div key={index} className="flex items-start gap-3 activity-log-item">
                             <div className="mt-1 flex-shrink-0 h-4 w-4 rounded-full bg-slate-700 border-2 border-slate-500 flex items-center justify-center">
                                <div className="h-1.5 w-1.5 rounded-full bg-cyan-400"></div>
                            </div>
                            <p className="flex-1 text-slate-300">{entry}</p>
                        </div>
                    ))}
                    <div ref={feedEndRef} />
                </div>
                 {log.length === 0 && (
                    <div className="flex items-center justify-center h-full text-slate-500">
                        <p>Waiting for agent to begin processing...</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ActivityFeed;
