

import React from 'react';

const EmptyStatePanel: React.FC<{ message?: string }> = ({ message }) => {
  return (
    <div className="flex-1 flex items-center justify-center text-center p-8 bg-slate-900/30 h-full">
      <div>
        <h3 className="text-2xl font-bold text-slate-300">No Output Available</h3>
        <p className="text-slate-400 mt-2 max-w-lg">
          {message || "This agent has not completed its task yet, so no artifact has been generated."}
        </p>
      </div>
    </div>
  );
};

export default EmptyStatePanel;