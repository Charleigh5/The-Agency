
import React, { useState, useRef, useCallback, useEffect } from 'react';
import ArtifactViewer from './ArtifactViewer';
import LiveAgentMonitor from './LiveAgentMonitor';
import ErrorBoundary from './ErrorBoundary';

const MIN_PANE_HEIGHT = 150;

const HorizontalResizeHandle: React.FC<{ onMouseDown: (e: React.MouseEvent) => void }> = ({ onMouseDown }) => (
    <div
      className="horizontal-resize-handle"
      onMouseDown={onMouseDown}
      role="separator"
      aria-orientation="horizontal"
      aria-label="Resize panels"
    />
);

const RightSidebar: React.FC = () => {
    const [topPaneHeight, setTopPaneHeight] = useState(400);
    const sidebarRef = useRef<HTMLDivElement>(null);
    const isResizing = useRef(false);

    const handleMouseDown = useCallback((e: React.MouseEvent) => {
        e.preventDefault();
        isResizing.current = true;
        document.body.style.cursor = 'row-resize';
        document.body.style.userSelect = 'none';
    }, []);

    const handleMouseUp = useCallback(() => {
        if (isResizing.current) {
            isResizing.current = false;
            document.body.style.cursor = 'default';
            document.body.style.userSelect = 'auto';
        }
    }, []);

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (!isResizing.current || !sidebarRef.current) return;
        
        const sidebarRect = sidebarRef.current.getBoundingClientRect();
        const newTopHeight = e.clientY - sidebarRect.top;
        const totalHeight = sidebarRect.height;

        if (newTopHeight > MIN_PANE_HEIGHT && (totalHeight - newTopHeight) > MIN_PANE_HEIGHT) {
            setTopPaneHeight(newTopHeight);
        }
    }, []);

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, [handleMouseMove, handleMouseUp]);

    return (
        <div ref={sidebarRef} className="h-full flex flex-col">
            <div style={{ height: `${topPaneHeight}px` }} className="min-h-0">
                <ErrorBoundary componentName="ArtifactViewer">
                    <ArtifactViewer />
                </ErrorBoundary>
            </div>
            <HorizontalResizeHandle onMouseDown={handleMouseDown} />
            <div className="flex-1 min-h-0">
                 <ErrorBoundary componentName="LiveAgentMonitor">
                    <LiveAgentMonitor />
                </ErrorBoundary>
            </div>
        </div>
    );
};

export default RightSidebar;
