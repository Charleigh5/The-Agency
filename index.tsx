
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { ProjectProvider } from './state/ProjectProvider';
import { SettingsProvider } from './state/SettingsProvider';
import { CollaborationProvider } from './state/CollaborationProvider';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <SettingsProvider>
      <CollaborationProvider>
        <ProjectProvider>
          <App />
        </ProjectProvider>
      </CollaborationProvider>
    </SettingsProvider>
  </React.StrictMode>
);