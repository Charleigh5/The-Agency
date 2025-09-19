
import React, { useEffect, useMemo, useState, useRef } from 'react';
import type { Artifact } from '../types';
import ToolInvocationSection from './ToolInvocationSection';
import ReasoningAnalysis from './ReasoningAnalysis';
import { useSimulation } from '../state/SimulationContext';
import EmptyStatePanel from './EmptyStatePanel';

declare const marked: {
  parse(markdown: string): string;
};

declare const hljs: {
  highlightElement(element: HTMLElement): void;
};

declare const mermaid: {
    render(id: string, txt: string, cb: (svgCode: string, bindFunctions?: (element: Element) => void) => void): string;
};


const Breadcrumb: React.FC<{ path: string }> = ({ path }) => {
  const parts = path.split('/').filter(Boolean);
  return (
    <nav className="flex items-center text-sm text-slate-400" aria-label="Breadcrumb">
      {parts.map((part, index) => {
        const isLast = index === parts.length - 1;
        return (
          <React.Fragment key={index}>
            <span className={isLast ? 'font-semibold text-white' : ''}>{part}</span>
            {!isLast && <span className="mx-2">/</span>}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

interface ArtifactViewerProps {
  viewingData?: {
    agentId: string;
    artifact: Artifact;
  };
}


const ArtifactViewer: React.FC<ArtifactViewerProps> = ({ viewingData }) => {
  const { state, dispatch } = useSimulation();
  const { selectedArtifactTitle, generatedArtifacts, agents, currentAgentId } = state;
  
  const [isCopied, setIsCopied] = useState(false);
  const [editorMode, setEditorMode] = useState<'view' | 'edit'>('view');
  const [editedContent, setEditedContent] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const contentRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selectedArtifactData = useMemo(() => {
    // If explicit data is passed (e.g., from a modal or specific view), use it.
    if (viewingData) {
        const agent = agents.find(a => a.id === viewingData.agentId);
        return { agent, artifact: viewingData.artifact };
    }
    // Otherwise, derive from global context (e.g., main IDE view)
    if (!selectedArtifactTitle) return null;
    
    const agentId = Object.keys(generatedArtifacts).find(id => generatedArtifacts[id].title === selectedArtifactTitle);
    if (!agentId) return null;

    const agent = agents.find(a => a.id === agentId);
    const artifact = generatedArtifacts[agentId];

    return { agent, artifact };
  }, [selectedArtifactTitle, generatedArtifacts, agents, viewingData]);


  const artifact = selectedArtifactData?.artifact;
  const agent = selectedArtifactData?.agent;

  const isLiveFollowing = agent?.id === currentAgentId;

  const mainContent = useMemo(() => {
    if (!agent || !artifact) return '';
    // For the dev agent, we strip out tool sections since they are displayed in a dedicated component.
    const toolInvocationRegex = /(### (LLM Tool Information|Simulated Tool Invocation)[\s\S]*?)(?=### (LLM Tool Information|Simulated Tool Invocation)|$)/gs;
    if (agent.id === 'dev') {
      return artifact.content.replace(toolInvocationRegex, '').trim();
    }
    return artifact.content;
  }, [agent, artifact]);


  const mainContentHtml = useMemo(() => {
    if (!mainContent) return '';
    if (typeof marked !== 'undefined') {
      return marked.parse(mainContent);
    }
    return `<pre>${mainContent}</pre>`;
  }, [mainContent]);

  useEffect(() => {
    if (editorMode === 'view' && mainContent && contentRef.current) {
        const highlightAndRender = () => {
            if (!contentRef.current) return;
            
            if (typeof hljs !== 'undefined') {
                const codeBlocks = contentRef.current.querySelectorAll('pre code:not(.language-mermaid)');
                codeBlocks.forEach(el => hljs.highlightElement(el as HTMLElement));
            }
            
            if (typeof mermaid !== 'undefined') {
                const mermaidElements = contentRef.current.querySelectorAll('code.language-mermaid');
                mermaidElements.forEach((el, index) => {
                    const diagramId = `mermaid-diagram-${Date.now()}-${index}`;
                    const diagramContainer = document.createElement('div');
                    diagramContainer.id = diagramId;
                    diagramContainer.className = 'flex justify-center items-center my-4 p-4 bg-slate-900/50 rounded-lg';
                    
                    const preElement = el.parentElement;
                    if (preElement) {
                        preElement.replaceWith(diagramContainer);
                    }

                    try {
                        mermaid.render(diagramId, el.textContent || '', (svgCode) => {
                           diagramContainer.innerHTML = svgCode;
                        });
                    } catch (e) {
                        console.error("Mermaid rendering failed:", e);
                        const errorMessage = document.createElement('div');
                        errorMessage.className = 'text-red-400 text-sm p-4 bg-red-900/50 rounded-lg';
                        errorMessage.innerHTML = '<p class="font-bold">Error rendering diagram.</p><p class="text-xs mt-1">Check console for details.</p>';
                        
                        diagramContainer.appendChild(errorMessage);
                    }
                });
            }
        };

        const timer = setTimeout(highlightAndRender, 50);

        return () => clearTimeout(timer);
    }
  }, [mainContent, mainContentHtml, editorMode]);

  useEffect(() => {
    if (editorMode === 'edit') {
        setEditedContent(mainContent);
    }
  }, [editorMode, mainContent]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
            setIsDropdownOpen(false);
        }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
}, []);

  const handleCopy = () => {
    if (artifact?.content) {
      navigator.clipboard.writeText(artifact.content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };
  
  const handleSave = () => {
      if (agent) {
          dispatch({ type: 'UPDATE_ARTIFACT_CONTENT', payload: { agentId: agent.id, newContent: editedContent }});
          setEditorMode('view');
      }
  };

  if (!agent || !artifact) {
    return (
        <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            <EmptyStatePanel message="Select a completed agent from the roster to view its generated artifact, or start a new simulation." />
        </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
      <header className="flex-shrink-0 border-b-2 border-slate-700/50 flex items-center justify-between p-3 bg-slate-900/40">
        <div className="flex-1 min-w-0">
          <Breadcrumb path={artifact.title} />
        </div>
        <div className="flex items-center gap-2">
           {isLiveFollowing && (
            <div className="flex items-center gap-2 mr-2 px-2 py-1 bg-yellow-500/20 text-yellow-300 text-xs font-bold rounded-full border border-yellow-500/30 animate-pulse">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                LIVE
            </div>
           )}
           <button
            onClick={handleCopy}
            className="px-3 py-1.5 text-sm font-semibold bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all"
            >
            {isCopied ? 'Copied!' : 'Copy'}
          </button>
          
          <div ref={dropdownRef} className="relative">
            <button
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="px-3 py-1.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all flex items-center gap-1"
                aria-haspopup="true"
                aria-expanded={isDropdownOpen}
            >
                <span>{editorMode === 'view' ? 'Actions' : 'Editing'}</span>
                 <svg xmlns="http://www.w3.org/2000/svg" className={`h-4 w-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
            </button>
            {isDropdownOpen && (
              <div className="absolute top-full right-0 mt-2 w-48 bg-slate-800 border border-slate-600 rounded-lg shadow-xl z-20 py-1" role="menu">
                  <button
                      onClick={() => { setEditorMode('edit'); setIsDropdownOpen(false); }}
                      className="w-full text-left px-3 py-2 text-sm text-slate-200 hover:bg-slate-700 transition-colors flex items-center gap-2"
                      role="menuitem"
                      disabled={editorMode === 'edit'}
                  >
                       <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" /></svg>
                      Edit Artifact
                  </button>
              </div>
            )}
          </div>
        </div>
      </header>
        <div className="flex-1 overflow-auto">
            {agent.id === 'ux' ? (
                <iframe
                    title="UX Prototype Preview"
                    srcDoc={artifact.content}
                    className="w-full h-full border-0 bg-white"
                    sandbox="allow-scripts"
                />
            ) : editorMode === 'edit' ? (
              <div className="h-full flex flex-col">
                  <textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="flex-1 w-full p-4 bg-slate-900 text-slate-200 font-mono text-sm outline-none resize-none"
                      aria-label="Artifact editor"
                  />
                  <div className="flex-shrink-0 p-2 border-t border-slate-700 bg-slate-800 flex justify-end gap-2">
                      <button onClick={() => setEditorMode('view')} className="px-4 py-2 text-sm font-semibold bg-slate-600 hover:bg-slate-700 text-white rounded-lg transition-all">Cancel</button>
                      <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all">Save Changes</button>
                  </div>
              </div>
            ) : (
                <div className="p-4 sm:p-6">
                    <div
                        ref={contentRef}
                        className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-cyan-400 prose-strong:text-white prose-a:text-indigo-400 prose-li:marker:text-cyan-400 prose-pre:bg-slate-900/70 prose-pre:border prose-pre:border-slate-700 prose-code:text-purple-300 prose-code:bg-slate-700/50 prose-code:rounded-md prose-code:px-1.5 prose-code:py-1 prose-code:before:content-[''] prose-code:after:content-['']"
                        dangerouslySetInnerHTML={{ __html: mainContentHtml }}
                    />
                    
                    {agent && artifact.reasoning && artifact.reasoning.length > 0 && (
                        <ReasoningAnalysis reasoning={artifact.reasoning} context={artifact.receivedContext} />
                    )}

                    {agent && agent.id === 'dev' && (
                        <ToolInvocationSection agentId={agent.id} artifactContent={artifact.content} />
                    )}
                </div>
            )}
        </div>
    </div>
  );
};

export default ArtifactViewer;
