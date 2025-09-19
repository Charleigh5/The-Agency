import React from 'react';
import type { Project } from '../types';

type FilterStatus = Project['status'] | 'all';

interface ProjectFilterBarProps {
    searchQuery: string;
    filterStatus: FilterStatus;
    onSearchChange: (query: string) => void;
    onFilterChange: (status: FilterStatus) => void;
}

const STATUSES: { value: FilterStatus; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'completed', label: 'Completed' },
    { value: 'error', label: 'Error' },
    { value: 'draft', label: 'Draft' },
];

const ProjectFilterBar: React.FC<ProjectFilterBarProps> = ({
    searchQuery,
    filterStatus,
    onSearchChange,
    onFilterChange,
}) => {
    return (
        <div className="w-full max-w-6xl mx-auto mt-8 px-2">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center">
                <div className="relative w-full sm:w-auto sm:flex-1">
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5 absolute top-1/2 left-3 -translate-y-1/2 text-slate-500"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        strokeWidth={2}
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    <input
                        type="text"
                        placeholder="Search projects by name..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-slate-900/50 border-2 border-slate-700 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors text-white"
                        aria-label="Search projects"
                    />
                </div>
                <div className="flex items-center gap-2 p-1 bg-slate-800/70 border border-slate-700 rounded-lg">
                    {STATUSES.map(({ value, label }) => {
                        const isActive = filterStatus === value;
                        return (
                            <button
                                key={value}
                                onClick={() => onFilterChange(value)}
                                className={`px-3 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                                    isActive
                                        ? 'bg-slate-700 text-white shadow-inner'
                                        : 'text-slate-400 hover:bg-slate-700/50 hover:text-slate-200'
                                }`}
                                aria-pressed={isActive}
                            >
                                {label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ProjectFilterBar;
