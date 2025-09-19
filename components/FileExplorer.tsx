
import React, { useMemo } from 'react';
import { useSimulation } from '../state/SimulationContext';

interface TreeNode {
  name: string;
  title?: string;
  children?: Record<string, TreeNode>;
}

const buildFileTree = (artifacts: Record<string, { title: string }>): Record<string, TreeNode> => {
  const root: Record<string, TreeNode> = {};

  Object.values(artifacts).forEach(({ title }) => {
    const parts = title.split('/');
    let currentNode = root;

    parts.forEach((part, index) => {
      if (!currentNode[part]) {
        currentNode[part] = { name: part };
        if (index < parts.length - 1) {
          currentNode[part].children = {};
        } else {
          // It's a file
          currentNode[part].title = title;
        }
      }
      if (currentNode[part].children) {
        currentNode = currentNode[part].children!;
      }
    });
  });
  return root;
};

const FolderIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" />
  </svg>
);

const FileIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
  </svg>
);


const FileTree: React.FC<{
  nodes: Record<string, TreeNode>;
  level: number;
}> = ({ nodes, level }) => {
  const { state, dispatch } = useSimulation();
  const { selectedArtifactTitle } = state;
  
  const sortedNodes = Object.values(nodes).sort((a, b) => {
    // Folders first, then files
    if (a.children && !b.children) return -1;
    if (!a.children && b.children) return 1;
    return a.name.localeCompare(b.name);
  });
  
  return (
    <>
      {sortedNodes.map(node => (
        <React.Fragment key={node.name}>
          {node.children ? (
            // Render folder
            <div>
              <div
                className="flex items-center gap-2 p-1 rounded cursor-pointer"
                style={{ paddingLeft: `${level * 16 + 4}px` }}
              >
                <FolderIcon />
                <span className="font-semibold text-slate-300 text-sm">{node.name}</span>
              </div>
              <FileTree nodes={node.children} level={level + 1} />
            </div>
          ) : (
            // Render file
            <button
              onClick={() => dispatch({ type: 'SELECT_ARTIFACT', payload: node.title! })}
              className={`w-full flex items-center gap-2 p-1 rounded text-left transition-colors ${selectedArtifactTitle === node.title ? 'bg-slate-700' : 'hover:bg-slate-700/50'}`}
              style={{ paddingLeft: `${level * 16 + 4}px` }}
            >
              <FileIcon />
              <span className={`text-sm ${selectedArtifactTitle === node.title ? 'text-white' : 'text-slate-400'}`}>{node.name}</span>
            </button>
          )}
        </React.Fragment>
      ))}
    </>
  );
};

interface FileExplorerProps {
  onToggleCollapse?: () => void;
  isModal?: boolean;
}

const FileExplorer: React.FC<FileExplorerProps> = ({ onToggleCollapse, isModal = false }) => {
  const { state } = useSimulation();
  const { generatedArtifacts } = state;

  const fileTree = useMemo(() => buildFileTree(generatedArtifacts), [generatedArtifacts]);
  
  const containerClasses = isModal
    ? "h-full flex flex-col bg-slate-900"
    : "h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden";

  return (
    <div className={containerClasses}>
      {!isModal && (
        <header className="flex-shrink-0 p-3 border-b-2 border-slate-700/50 bg-slate-900/40 flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">File Explorer</h2>
            {onToggleCollapse && (
            <button 
                onClick={onToggleCollapse} 
                className="p-1 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                title="Collapse Panel"
            >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
            </button>
            )}
        </header>
      )}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {Object.keys(fileTree).length > 0 ? (
          <FileTree nodes={fileTree} level={0} />
        ) : (
            <div className="flex items-center justify-center h-full text-center text-slate-500 p-4">
                <p>No files generated yet. Start a simulation to see project artifacts appear here.</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default FileExplorer;
