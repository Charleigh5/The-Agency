
import React, { useState } from 'react';
import Header from '../components/Header';
import NewProjectCreator from '../components/NewProjectCreator';
import ProjectList from '../components/ProjectList';
import ProjectFilterBar from '../components/ProjectFilterBar';
import type { Project } from '../types';

type FilterStatus = Project['status'] | 'all';

const Dashboard: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');

  return (
    <div className="flex flex-col flex-1 p-4 sm:p-6 lg:p-8 min-h-0 overflow-y-auto">
      <Header />
      <main className="mt-8 flex flex-col flex-1 min-h-0">
        <NewProjectCreator />
        <ProjectFilterBar 
          searchQuery={searchQuery}
          filterStatus={filterStatus}
          onSearchChange={setSearchQuery}
          onFilterChange={setFilterStatus}
        />
        <ProjectList 
          searchQuery={searchQuery}
          filterStatus={filterStatus}
        />
      </main>
    </div>
  );
};

export default Dashboard;
