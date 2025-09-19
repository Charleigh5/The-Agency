
import React from 'react';

interface DiffViewerProps {
  inputContext: string;
  outputArtifact: string;
  leftTitle?: string;
  rightTitle?: string;
}

const Panel: React.FC<{ title: string; content: string }> = ({ title, content }) => (
    <div className="flex-1 flex flex-col min-w-0 h-full">
        <div className="flex-shrink-0 p-3 bg-slate-800/70 border-b-2 border-slate-700">
            <h3 className="font-bold text-lg text-slate-300">{title}</h3>
        </div>
        <div className="overflow-auto p-4 bg-slate-900 h-full">
            <pre className="text-sm text-gray-300 whitespace-pre-wrap break-words">
                {content || 'No content available.'}
            </pre>
        </div>
    </div>
);


const DiffViewer: React.FC<DiffViewerProps> = ({ inputContext, outputArtifact, leftTitle = "Input Context", rightTitle = "Generated Artifact" }) => {
  return (
    <div className="h-full flex flex-col sm:flex-row divide-x-2 divide-slate-700">
        <Panel title={leftTitle} content={inputContext} />
        <Panel title={rightTitle} content={outputArtifact} />
    </div>
  );
};

export default DiffViewer;