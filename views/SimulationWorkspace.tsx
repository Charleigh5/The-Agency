
import React, { useState, useCallback, useRef, useEffect } from 'react';
import Header from '../components/Header';
import AgentList from '../components/AgentList';
import WorkflowDiagram from '../components/WorkflowDiagram';
import { useSimulation } from '../state/SimulationContext';
import ResizeHandle from '../components/ResizeHandle';
import RightSidebar from '../components/RightSidebar';
import ViewModeSwitcher from '../components/ViewModeSwitcher';
import SimulationControls from '../components/SimulationControls';
import DevModeView from '../components/DevModeView';
import ImageModeView from '../components/ImageModeView';
import CompareModeView from '../components/CompareModeView';
import AnimationLayer from '../components/AnimationLayer';
import KnowledgeBaseViewer from '../components/KnowledgeBaseViewer';
import { useMediaQuery } from '../hooks/useMediaQuery';
import MobilePanel from '../components/MobilePanel';
import MobileToolbar, { MobileView } from '../components/MobileToolbar';
import FileExplorer from '../components/FileExplorer';
import GlobalActivityLog from '../components/GlobalActivityLog';
import ArtifactViewer from '../components/ArtifactViewer';
import ErrorBoundary from '../components/ErrorBoundary';

const SuccessNotification: React.FC<{ onClose: () => void }> = ({ onClose }) => {
    const [visible, setVisible] = React.useState(true);

    React.useEffect(() => {
        const timer = setTimeout(() => {
            setVisible(false);
        }, 4000); 

        const closeTimer = setTimeout(() => {
            onClose();
        }, 4500); 

        return () => {
            clearTimeout(timer);
            clearTimeout(closeTimer);
        };
    }, [onClose]);

    return (
        <div className={`fixed bottom-10 left-1/2 -translate-x-1/2 z-[60] transition-all duration-500 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`} aria-live="assertive">
            <div className="bg-gradient-to-r from-green-500 via-emerald-500 to-teal-600 text-white font-bold rounded-lg shadow-2xl p-4 flex items-center gap-4 border-2 border-green-300/50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 flex-shrink-0" fill="none" viewBox="0 0 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p>Simulation Complete! The agentic workflow has successfully finished.</p>
            </div>
        </div>
    );
};

const MIN_PANEL_WIDTH = 300;

const SimulationWorkspace: React.FC = () => {
    const { state, dispatch } = useSimulation();
    const { simulationSuccess, error, userPrompt, viewMode, selectedAgent, generatedArtifacts } = state;

    const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
    const [leftPanelWidth, setLeftPanelWidth] = useState(320);
    const [rightPanelWidth, setRightPanelWidth] = useState(500);
    
    const isMobile = useMediaQuery('(max-width: 767px)');
    const [mobileView, setMobileView] = useState<MobileView>('artifact');

    const resizingHandle = useRef<'left' | 'right' | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const handleMouseDown = useCallback((e: React.MouseEvent, handle: 'left' | 'right') => {
        e.preventDefault();
        resizingHandle.current = handle;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    }, []);
  
    const handleMouseUp = useCallback(() => {
        if (resizingHandle.current) {
            resizingHandle.current = null;
            document.body.style.cursor = 'default';
            document.body.style.userSelect = 'auto';
        }
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!resizingHandle.current || !containerRef.current) return;
        
        const containerRect = containerRef.current.getBoundingClientRect();

        if (resizingHandle.current === 'left') {
            const newLeftWidth = e.clientX - containerRect.left;
            if (newLeftWidth > MIN_PANEL_WIDTH && containerRect.width - newLeftWidth - rightPanelWidth > MIN_PANEL_WIDTH) {
                setLeftPanelWidth(newLeftWidth);
            }
        } else if (resizingHandle.current === 'right') {
            const newRightWidth = containerRect.right - e.clientX;
            if (newRightWidth > MIN_PANEL_WIDTH && containerRect.width - newRightWidth - leftPanelWidth > MIN_PANEL_WIDTH) {
                setRightPanelWidth(newRightWidth);
            }
        }
    }, [leftPanelWidth, rightPanelWidth]);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);
    
    const renderMainPanel = () => {
        switch (viewMode) {
            case 'canvas':
                return (
                    <ErrorBoundary componentName="WorkflowDiagram">
                        <WorkflowDiagram />
                    </ErrorBoundary>
                );
            case 'dev':
                return <DevModeView />;
            case 'image':
                return <ImageModeView />;
            case 'compare':
                return (
                    <ErrorBoundary componentName="CompareModeView">
                        <CompareModeView />
                    </ErrorBoundary>
                );
            default:
                 return (
                    <ErrorBoundary componentName="WorkflowDiagram">
                        <WorkflowDiagram />
                    </ErrorBoundary>
                );
        }
    };
    
    const renderMobilePanel = () => {
        const selectedArtifact = selectedAgent ? generatedArtifacts[selectedAgent.id] : null;

        switch (mobileView) {
            case 'explorer':
                return (
                    <MobilePanel title="Agent Roster & Files" onClose={() => setMobileView('artifact')}>
                        <ErrorBoundary componentName="AgentList (Mobile)">
                            <AgentList />
                        </ErrorBoundary>
                        <div className="p-2 border-t border-slate-700">
                             <ErrorBoundary componentName="FileExplorer (Mobile)">
                                <FileExplorer isModal />
                            </ErrorBoundary>
                        </div>
                    </MobilePanel>
                );
            case 'log':
                return (
                    <MobilePanel title="Global Activity Log" onClose={() => setMobileView('artifact')}>
                        <GlobalActivityLog isModal />
                    </MobilePanel>
                );
            case 'artifact':
                return selectedAgent && selectedArtifact
                    ? (
                        <ErrorBoundary componentName="ArtifactViewer (Mobile)">
                            <ArtifactViewer viewingData={{ agentId: selectedAgent.id, artifact: selectedArtifact }} />
                        </ErrorBoundary>
                    )
                    : (
                         <ErrorBoundary componentName="ArtifactViewer (Mobile)">
                            <ArtifactViewer />
                        </ErrorBoundary>
                    );
            default:
                return null;
        }
    };


    return (
        <div className="flex flex-col flex-1 p-4 sm:p-6 lg:p-8 min-h-0">
            <AnimationLayer />
            <Header projectName={userPrompt} />
            
            {error && (
                <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 w-full max-w-2xl p-3 bg-red-900/80 border border-red-500 text-red-200 rounded-lg text-center" role="alert">
                    <strong>Error:</strong> {error}
                </div>
            )}
            {simulationSuccess && <SuccessNotification onClose={() => dispatch({ type: 'CLOSE_SUCCESS_NOTIFICATION' })} />}
            <KnowledgeBaseViewer isOpen={isKnowledgeModalOpen} onClose={() => setIsKnowledgeModalOpen(false)} />
            
            {/* Desktop Layout */}
            <main
                ref={containerRef}
                className="hidden md:grid flex-1 gap-0 min-h-0 mt-4"
                style={{ gridTemplateColumns: `${leftPanelWidth}px 12px 1fr 12px ${rightPanelWidth}px`}}
            >
                {/* Left Panel */}
                <div className="min-w-0 h-full">
                    <ErrorBoundary componentName="AgentList">
                        <AgentList />
                    </ErrorBoundary>
                </div>
                <ResizeHandle onMouseDown={(e) => handleMouseDown(e, 'left')} />

                {/* Center Panel */}
                <div className="flex-1 min-w-0 flex flex-col gap-4 px-2">
                    <div className="flex justify-between items-center flex-shrink-0">
                        <ViewModeSwitcher />
                        <SimulationControls />
                        <button onClick={() => setIsKnowledgeModalOpen(true)} className="px-3 py-2 text-sm font-semibold bg-slate-700/50 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all">
                            Knowledge Base
                        </button>
                    </div>
                    <div className="flex-1 min-h-0">
                        {renderMainPanel()}
                    </div>
                </div>
                <ResizeHandle onMouseDown={(e) => handleMouseDown(e, 'right')} />
                {/* Right Panel */}
                <div className="min-w-0 h-full">
                    <RightSidebar />
                </div>
            </main>
            
             {/* Mobile Layout */}
            <main className="flex-1 flex flex-col min-h-0 mt-4 md:hidden">
                <div className="flex justify-center mb-4">
                    <SimulationControls />
                </div>
                <div className="flex-1 min-h-0 pb-16">
                    {renderMobilePanel()}
                </div>
                <MobileToolbar activeView={mobileView} onViewChange={setMobileView} />
            </main>
        </div>
    );
};

export default SimulationWorkspace;
