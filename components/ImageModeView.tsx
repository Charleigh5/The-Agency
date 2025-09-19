
import React, { useMemo } from 'react';
import { useSimulation } from '../state/SimulationContext';
import EmptyStatePanel from './EmptyStatePanel';
import ArtifactViewer from './ArtifactViewer';
import ErrorBoundary from './ErrorBoundary';

const ImageModeView: React.FC = () => {
    const { state } = useSimulation();
    const { generatedArtifacts } = state;
    
    // In this app, only the UX agent is expected to produce visual output.
    const uxArtifact = useMemo(() => generatedArtifacts['ux'], [generatedArtifacts]);

    return (
        <div className="h-full bg-slate-800/50 border border-slate-700 rounded-xl overflow-hidden">
            {uxArtifact ? (
                <ErrorBoundary componentName="ArtifactViewer (Image Mode)">
                    <ArtifactViewer viewingData={{ agentId: 'ux', artifact: uxArtifact }} />
                </ErrorBoundary>
            ) : (
                <EmptyStatePanel message="No visual artifacts found. The UX Expert Agent has not run or did not produce an artifact." />
            )}
        </div>
    );
};

export default ImageModeView;
