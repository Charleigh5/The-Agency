
import React, { useState, useEffect, useMemo } from 'react';
import type { Agent, UserAnnotation, Subtask, Action } from '../types';
import { useSimulation } from '../state/SimulationContext';
import { useSettings } from '../state/SettingsProvider';
import { AGENT_ICONS, DefaultIcon } from './IconComponents';

declare const marked: {
  parse(markdown: string): string;
};

interface AgentDetailProps {
  agent: Agent;
  annotations: Partial<UserAnnotation>;
  dispatch: React.Dispatch<Action>;
}

const DetailSection: React.FC<{ title: string; items: string[] }> = ({ title, items }) => (
  <div>
    <h4 className="text-lg font-semibold text-cyan-400 mb-2">{title}</h4>
    <ul className="list-disc list-inside space-y-1 text-gray-300 pl-2">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  </div>
);

const AgentDetail: React.FC<AgentDetailProps> = ({ agent, annotations, dispatch }) => {
  const [documentation, setDocumentation] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const { state } = useSimulation();
  const { llmService, isCurrentProviderConfigured, settings } = useSettings();

  const Icon = AGENT_ICONS[agent.id] || DefaultIcon;
  
  const artifact = state.generatedArtifacts[agent.id];
  const agentError = state.agentErrors[agent.id];

  // Reset state when the agent changes
  useEffect(() => {
    setDocumentation(null);
    setIsGenerating(false);
  }, [agent.id]);
  
  const handleGenerateDocumentation = async () => {
    if (!isCurrentProviderConfigured) {
        alert("Cannot generate documentation. The current AI provider is not configured. Please add an API key in the settings.");
        return;
    }
    setIsGenerating(true);
    setDocumentation(null);

    const prompt = `
Generate an operational briefing document for the following AI agent.

**Agent Configuration:**
- Name: ${agent.name}
- Role: ${agent.role}
- Phase: ${agent.phase}
- Description: ${agent.description}
- Knowledge Base: ${agent.knowledgeBase.join(', ')}
- Persona: ${agent.persona.join(', ')}
- Core Rules: ${agent.rules.join('; ')}
- Error Handling Protocols: ${agent.errorHandling.join('; ')}
- Outputs To: Determined dynamically by the Orchestrator Agent
- Receives From: Determined dynamically by the Orchestrator Agent based on workflow progress

**Documentation Requirements:**
The document must include the following sections in markdown format:

1.  ### Overview
    A brief, one-paragraph summary of the agent's primary function and its position in the SDLC.

2.  ### Core Responsibilities
    A bulleted list detailing the agent's key tasks and objectives. This should be an expansion of its description and rules.

3.  ### Interaction Protocol
    - **Inputs**: Describe what kind of data or artifacts the agent expects to receive. Note that the specific preceding agent is determined dynamically.
    - **Outputs**: Describe the artifact the agent produces. Note that the receiving agent is determined dynamically by the central Orchestrator.

4.  ### Operational Parameters
    - **Guiding Persona**: Briefly explain the agent's persona.
    - **Key Knowledge**: Highlight 2-3 of the most important items from its knowledge base.
    - **Primary Directives**: Summarize its most critical rules.
`;

    try {
        const systemInstruction = "You are an expert technical writer specializing in documenting AI agent systems for software development lifecycle (SDLC) workflows. Your task is to generate a clear and concise operational briefing document for a specific agent based on its configuration data. The output must be in well-formatted markdown. The tone should be professional, clear, and informative. Do not add any conversational text, preamble, or conclusion.";
        
        const response = await llmService.generateContent({
            model: settings.model,
            prompt,
            systemInstruction
        });
        
        setDocumentation(response.text);
    } catch (error) {
        console.error("Failed to generate documentation:", error);
        setDocumentation("Error: Failed to generate documentation. Please check the console for details.");
    } finally {
        setIsGenerating(false);
    }
};

const documentationHtml = useMemo(() => {
    if (!documentation) return null;
    if (typeof marked === 'undefined') return { __html: `<pre>${documentation}</pre>` };
    return { __html: marked.parse(documentation) };
}, [documentation]);


  return (
    <div className="p-4 sm:p-6">
      <div className="max-w-4xl mx-auto">
        {agentError && (
          <div className="mb-6 p-4 bg-red-900/50 border-2 border-red-500/60 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold text-red-300 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Execution Error
            </h3>
            <pre className="mt-2 text-sm text-red-200 whitespace-pre-wrap font-mono bg-red-900/30 p-3 rounded-md max-h-60 overflow-y-auto">
              {agentError}
            </pre>
          </div>
        )}
        <header className="mb-6 flex items-center gap-4">
          <Icon className="w-16 h-16 text-cyan-400 flex-shrink-0" />
          <div className="flex-1">
            <h2 className="text-2xl font-extrabold text-white">{agent.name}</h2>
            <p className="text-md text-cyan-300">{agent.role}</p>
            <p className="mt-2 text-gray-400">{agent.description}</p>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <DetailSection title="Knowledge Base" items={agent.knowledgeBase} />
          <DetailSection title="Persona" items={agent.persona} />
          <DetailSection title="Rules & Directives" items={agent.rules} />
          <DetailSection title="Error Handling Protocols" items={agent.errorHandling} />
        </div>
        
        {artifact && artifact.receivedContext && (
            <div className="mt-6">
                <h4 className="text-lg font-semibold text-cyan-400 mb-2">Received Context</h4>
                <div className="p-3 bg-slate-900/70 border border-slate-700 rounded-lg max-h-40 overflow-y-auto">
                    <pre className="text-xs text-gray-300 whitespace-pre-wrap">{artifact.receivedContext}</pre>
                </div>
            </div>
        )}

        <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
                <h4 className="text-lg font-semibold text-cyan-400">Operational Briefing</h4>
                <button
                    onClick={handleGenerateDocumentation}
                    disabled={isGenerating || !isCurrentProviderConfigured}
                    className="px-4 py-2 text-sm font-semibold bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    {isGenerating ? (
                        <>
                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Generating...
                        </>
                    ) : 'Generate Briefing'}
                </button>
            </div>
            {(isGenerating || documentation) && (
                <div className="mt-4 p-4 bg-slate-900/70 border border-slate-700 rounded-lg min-h-[10rem] flex items-center justify-center">
                    {isGenerating && (
                        <div className="text-slate-400">
                            <span>Generating briefing, please wait...</span>
                        </div>
                    )}
                    {documentationHtml && (
                        <div
                            className="prose prose-invert max-w-none prose-p:text-gray-300 prose-headings:text-cyan-400 prose-strong:text-white"
                            dangerouslySetInnerHTML={documentationHtml}
                        />
                    )}
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

export default AgentDetail;
