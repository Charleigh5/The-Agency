import React, { useMemo } from 'react';
import { useProject } from '../state/ProjectContext';
import ProjectCard from './ProjectCard';
import type { Project } from '../types';

type FilterStatus = Project['status'] | 'all';

interface ProjectListProps {
    searchQuery: string;
    filterStatus: FilterStatus;
}

const ProjectList: React.FC<ProjectListProps> = ({ searchQuery, filterStatus }) => {
    const { projectState, projectDispatch } = useProject();
    
    const allProjects = useMemo(() => {
        return Object.values(projectState.projects).sort((a, b) => b.lastModified - a.lastModified);
    }, [projectState.projects]);

    const filteredProjects = useMemo(() => {
        return allProjects.filter(project => {
            const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
            return matchesSearch && matchesStatus;
        });
    }, [allProjects, searchQuery, filterStatus]);


    const handleOpen = (id: string) => {
        projectDispatch({ type: 'SET_ACTIVE_PROJECT', payload: id });
    };
    
    const handleDelete = (id: string) => {
        projectDispatch({ type: 'DELETE_PROJECT', payload: id });
    };

    if (allProjects.length === 0) {
        return (
            <div className="text-center py-10">
                <h3 className="text-xl font-semibold text-slate-400">No projects yet.</h3>
                <p className="text-slate-500">Create your first project above to get started!</p>
            </div>
        );
    }

    if (filteredProjects.length === 0) {
        return (
            <div className="text-center py-10">
                <h3 className="text-xl font-semibold text-slate-400">No projects found.</h3>
                <p className="text-slate-500">Try adjusting your search or filter criteria.</p>
            </div>
        );
    }
    
    return (
        <div className="w-full max-w-6xl mx-auto mt-4">
            <h2 className="text-xl font-bold text-white mb-4 px-2">Your Projects</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredProjects.map(project => (
                    <ProjectCard 
                        key={project.id} 
                        project={project}
                        onOpen={handleOpen}
                        onDelete={handleDelete}
                    />
                ))}
            </div>
        </div>
    );
};

export default ProjectList;
