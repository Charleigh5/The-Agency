
import React from 'react';
import type { Project } from '../types';
import { TrashIcon } from './IconComponents';

interface ProjectCardProps {
    project: Project;
    onOpen: (id: string) => void;
    onDelete: (id: string) => void;
}

const getStatusClasses = (status: Project['status']) => {
    switch (status) {
        case 'completed':
            return {
                badge: 'bg-green-500/20 text-green-300 border-green-500/30',
                text: 'Completed',
            };
        case 'in-progress':
            return {
                badge: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30 animate-pulse',
                text: 'In Progress',
            };
        case 'error':
             return {
                badge: 'bg-red-500/20 text-red-300 border-red-500/30',
                text: 'Error',
            };
        case 'draft':
        default:
            return {
                badge: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
                text: 'Draft',
            };
    }
};

const ProjectCard: React.FC<ProjectCardProps> = ({ project, onOpen, onDelete }) => {
    const { badge, text } = getStatusClasses(project.status);
    
    const handleDelete = (e: React.MouseEvent) => {
        e.stopPropagation();
        if(window.confirm(`Are you sure you want to delete the project "${project.name}"? This action cannot be undone.`)) {
            onDelete(project.id);
        }
    };

    return (
        <div 
            className="group relative bg-slate-800/60 border border-slate-700 rounded-lg p-4 flex flex-col justify-between h-48 cursor-pointer transition-all duration-300 hover:border-cyan-500 hover:bg-slate-700/50 hover:-translate-y-1"
            onClick={() => onOpen(project.id)}
        >
            <div>
                <span className={`inline-block px-2 py-0.5 text-xs font-semibold rounded-full border ${badge}`}>
                    {text}
                </span>
                <h3 className="mt-2 text-lg font-bold text-white leading-tight truncate" title={project.name}>
                    {project.name}
                </h3>
            </div>
            <div>
                 <p className="text-xs text-slate-400 mt-4">
                    Last modified: {new Date(project.lastModified).toLocaleString()}
                </p>
            </div>
             <button 
                onClick={handleDelete}
                className="absolute top-2 right-2 p-1.5 text-slate-500 rounded-full hover:bg-red-500/20 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                aria-label="Delete project"
             >
                <TrashIcon className="h-5 w-5" />
            </button>
        </div>
    );
};

export default ProjectCard;
