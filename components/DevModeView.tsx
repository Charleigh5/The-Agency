
import React from 'react';
import { useSimulation } from '../state/SimulationContext';
import ArtifactViewer from './ArtifactViewer';
import EmptyStatePanel from './EmptyStatePanel';
import ErrorBoundary from './ErrorBoundary';

const DevModeView: React.FC = () => {
    const { state } = useSimulation();
    const { generatedArtifacts, selectedAgent } = state;

    const hasArtifacts = Object.keys(generatedArtifacts).length > 0;

    if (!hasArtifacts) {
        return (
            <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
                <EmptyStatePanel message="No artifacts have been generated yet. Run a simulation to see results in Dev Mode." />
            </div>
        );
    }
    
    const selectedArtifact = selectedAgent ? generatedArtifacts[selectedAgent.id] : null;

    return (
        <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            {selectedAgent && selectedArtifact ? (
                 <ErrorBoundary componentName="ArtifactViewer (Dev Mode)">
                    <ArtifactViewer viewingData={{ agentId: selectedAgent.id, artifact: selectedArtifact }} />
                </ErrorBoundary>
            ) : (
                <EmptyStatePanel message="Select a completed agent from the roster on the left to view its artifact." />
            )}
        </div>
    );
};

export default DevModeView;
