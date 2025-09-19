
import { useCallback } from 'react';
import type { Agent, Artifact, Action, ReasoningItem, SDLCPhase } from '../types';
import { useSimulation } from '../state/SimulationContext';
import { useSettings } from '../state/SettingsProvider';
import { LLMService } from '../services/llm';
import { AGENT_ACTIVITY_LOGS } from '../constants';
import { Type } from '@google/genai';

const AGENT_PROCESSING_DELAY_MS = 1500;

interface ParsedOutput {
    content: string;
    reasoning?: ReasoningItem[];
}

const parseAgentResponse = (responseText: string): ParsedOutput => {
    const reasoningRegex = /--- REASONING ---\s*([\s\S]*?)\s*--- END REASONING ---/;
    const reasoningMatch = responseText.match(reasoningRegex);
    
    const content = responseText.replace(reasoningRegex, '').trim();
    
    if (reasoningMatch) {
        try {
            const reasoningArray = JSON.parse(reasoningMatch[1].trim());
            if (Array.isArray(reasoningArray) && reasoningArray.every(item => 'source_quote' in item && 'explanation' in item)) {
                return { content, reasoning: reasoningArray };
            }
        } catch (error) {
            console.warn("Failed to parse reasoning block as JSON:", error);
        }
    }
    
    return { content };
};

const getPhaseForAgent = (agentId: string, agents: Agent[]): SDLCPhase | null => {
    const agent = agents.find(a => a.id === agentId);
    return agent ? agent.phase : null;
};


export const useSimulationEngine = () => {
  const { state, dispatch } = useSimulation();
  const { llmService, isCurrentProviderConfigured, settings } = useSettings();
  const { agents } = state;

    const generateAgentOutput = useCallback(async (agent: Agent, context: string): Promise<Artifact> => {
        dispatch({ type: 'APPEND_ACTIVITY_LOG', payload: { type: 'status', message: `Preparing context for ${agent.name}...` } });
        
        const systemInstruction = `
You are the ${agent.name}, a specialized AI agent with the role of "${agent.role}".
Your persona is: ${agent.persona.join(' ')}
You must strictly adhere to the following rules:
${agent.rules.map(rule => `- ${rule}`).join('\n')}

Your knowledge base includes: ${agent.knowledgeBase.join(', ')}

Error Handling Protocol: ${agent.errorHandling.join(' ')}

You will receive a context blob containing the overall project goal and artifacts from previous agents.
Your task is to generate the specific artifact required by your role, based on the provided context.
If the context is insufficient, state what is missing.

First, think step-by-step about how you will approach the task. If you need more information about a tool, component, or protocol (like MCP or a UI design system), state that you will "query the unified knowledge pool" for that information.

Then, generate your final output.
Your output should be a well-formatted markdown document unless your role explicitly requires a different format (e.g., code, HTML).

For transparency, include a "Reasoning" section at the end of your output, formatted as follows. This section MUST be valid JSON.
--- REASONING ---
[
  {"source_quote": "A specific quote from the input context that influenced your decision.", "explanation": "A detailed explanation of how this quote led to a specific part of your output."},
  {"source_quote": "Another quote...", "explanation": "Explanation for another decision..."}
]
--- END REASONING ---
`;
        const prompt = `
Here is the context for your task. Use this to generate your artifact.

--- START CONTEXT ---
${context}
--- END CONTEXT ---

Now, fulfill your role as the ${agent.name} and generate your designated artifact.
`;
        if (isCurrentProviderConfigured) {
            // --- New Two-Step Generation Logic ---

            // 1. First Pass: Generate a plan and check if a knowledge query is needed.
            dispatch({ type: 'APPEND_ACTIVITY_LOG', payload: { type: 'status', message: `Agent is planning its approach...` } });
            const initialResponse = await llmService.generateContent({
                model: settings.model,
                prompt,
                systemInstruction,
            });

            let finalContent = initialResponse.text;
            let knowledgeContext = '';

            // 2. Check for knowledge query trigger phrase.
            const queryTrigger = /query the unified knowledge pool about (.*?)\./i;
            const queryMatch = initialResponse.text.match(queryTrigger);

            if (queryMatch && queryMatch[1]) {
                const knowledgeQuery = queryMatch[1].trim();
                dispatch({ type: 'APPEND_ACTIVITY_LOG', payload: { type: 'status', message: `Agent is querying knowledge pool about: "${knowledgeQuery}"` } });
                
                // --- Real API Call ---
                try {
                    const response = await fetch('http://127.0.0.1:8000/api/query-knowledge', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ question: knowledgeQuery }),
                    });
                    if (!response.ok) throw new Error(`API request failed with status ${response.status}`);
                    const data = await response.json();
                    knowledgeContext = `\n\n--- CONTEXT FROM KNOWLEDGE POOL ---\n${data.context}\n--- END CONTEXT ---`;
                } catch (error) {
                    console.error("Failed to query knowledge pool:", error);
                    knowledgeContext = `\n\n--- CONTEXT FROM KNOWLEDGE POOL ---\nError: Could not retrieve knowledge for "${knowledgeQuery}".\n--- END CONTEXT ---`;
                }
                
                // 3. Second Pass: Generate the final output with the new context.
                dispatch({ type: 'APPEND_ACTIVITY_LOG', payload: { type: 'status', message: `Agent is regenerating artifact with new knowledge...` } });
                const finalResponse = await llmService.generateContent({ model: settings.model, prompt: prompt + knowledgeContext, systemInstruction });
                finalContent = finalResponse.text;
            }
            const parsed = parseAgentResponse(finalContent);

            return {
                title: '...', // Title will be set in the reducer
                content: parsed.content,
                reasoning: parsed.reasoning,
                timestamp: new Date(),
                receivedContext: context,
            };
        } else {
             // Mock response if no API key
            await new Promise(resolve => setTimeout(resolve, AGENT_PROCESSING_DELAY_MS));
            
            const mockContent = `## ${agent.name} Mock Output\n\nThis is a simulated artifact for the ${agent.role}.\n\n**Received Context Summary:**\nThe initial prompt was: "${state.userPrompt.substring(0, 100)}..."\n\n**Generated Content:**\nBased on the persona and rules, this agent would now produce its primary output. For example, the ${agent.name} would generate:\n- A comprehensive project brief.\n- Detailed user stories.\n- A complete technical architecture diagram.\n- Fully functional source code.\n\n--- REASONING ---\n[\n  {\n    "source_quote": "The user wants a to-do list application.",\n    "explanation": "This quote directly led to the decision to structure the output as a set of requirements for a task management app."\n  }\n]\n--- END REASONING ---`;
            const parsed = parseAgentResponse(mockContent);
            return {
                title: '...',
                content: parsed.content,
                reasoning: parsed.reasoning,
                timestamp: new Date(),
                receivedContext: context,
            };
        }
    }, [dispatch, isCurrentProviderConfigured, llmService, settings.model, state.userPrompt]);


    const invokeOrchestrator = useCallback(async (context: string, completedAgentIds: string[], agents: Agent[]): Promise<string | null> => {
        const orchestrator = agents.find(a => a.id === 'orchestrator');
        if (!orchestrator) {
            console.error("Orchestrator agent not found!");
            return null;
        }

        const candidateAgentIds = agents
            .filter(a => !completedAgentIds.includes(a.id) && a.id !== 'orchestrator')
            .map(a => a.id);

        if (candidateAgentIds.length === 0) {
            return null; // All agents are complete
        }

        const systemInstruction = `
You are the ${orchestrator.name}, a specialized AI agent with the role of "${orchestrator.role}".
Your persona is: ${orchestrator.persona.join(' ')}
You must strictly adhere to the following rules:
${orchestrator.rules.map(rule => `- ${rule}`).join('\n')}

Your task is to analyze the current state of the project and decide which agent should be invoked next.
You must choose from a list of available, non-completed agents.
Your response MUST be a JSON object with a single key "next_agent_id", and the value must be the ID of the agent you have chosen. Do not provide any other text or explanation.
Example: {"next_agent_id": "pm"}
`;

        const prompt = `
**Project Context:**
${context}

---
**Project State:**
- **Completed Agents:** [${completedAgentIds.join(', ')}]
- **Remaining Candidate Agents:** [${candidateAgentIds.join(', ')}]

Based on the context and the project state, which agent should run next?
Respond with only the JSON object.
`;

        if (isCurrentProviderConfigured) {
            try {
                const response = await llmService.generateContent({
                    model: settings.model,
                    prompt,
                    systemInstruction,
                    jsonResponseSchema: { type: Type.OBJECT, properties: { next_agent_id: { type: Type.STRING } } }
                });
                
                const result = JSON.parse(response.text.trim());
                const nextAgentId = result.next_agent_id;
                
                if (candidateAgentIds.includes(nextAgentId)) {
                    return nextAgentId;
                } else {
                     console.error(`Orchestrator chose an invalid or already completed agent: ${nextAgentId}. Falling back to default order.`);
                    // Fallback to the first available candidate if the orchestrator fails
                    return candidateAgentIds[0];
                }

            } catch (error) {
                console.error("Error invoking orchestrator:", error);
                // Fallback to default order on error
                return candidateAgentIds[0];
            }
        } else {
            // Mock logic for when no API key is available
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Find the agent whose dependencies are met
            const nextAgent = agents.find(agent => 
                !completedAgentIds.includes(agent.id) &&
                agent.id !== 'orchestrator' &&
                (agent.dependencies ?? []).every(dep => completedAgentIds.includes(dep))
            );
            return nextAgent ? nextAgent.id : null;
        }
    }, [isCurrentProviderConfigured, llmService, settings.model]);


    const runSimulation = useCallback(async (userPrompt: string) => {
        dispatch({ type: 'RUN_SIMULATION', payload: userPrompt });

        let currentContext = `Initial User Prompt: "${userPrompt}"`;
        let completedIds: string[] = [];
        let nextAgentId: string | null = 'analyst'; // Start with the analyst agent

        while (nextAgentId) {
            const currentAgent = agents.find(a => a.id === nextAgentId);
            if (!currentAgent) {
                dispatch({ type: 'SET_ERROR', payload: `Agent with ID ${nextAgentId} not found.` });
                return;
            }

            dispatch({ type: 'SET_CURRENT_AGENT', payload: currentAgent.id });
            
            // Simulate progress and activity log
            const activityLogs = AGENT_ACTIVITY_LOGS[currentAgent.id] || [];
            for (let i = 0; i < activityLogs.length; i++) {
                await new Promise(resolve => setTimeout(resolve, AGENT_PROCESSING_DELAY_MS / activityLogs.length));
                dispatch({ type: 'APPEND_ACTIVITY_LOG', payload: { type: 'status', message: activityLogs[i] } });
                const progress = ((i + 1) / activityLogs.length) * 100;
                dispatch({ type: 'SET_AGENT_PROGRESS', payload: progress });
            }

            try {
                const artifact = await generateAgentOutput(currentAgent, currentContext);
                
                dispatch({ type: 'AGENT_COMPLETE', payload: { agentId: currentAgent.id, artifact } });
                
                // Update context and completed list
                currentContext += `\n\n--- ARTIFACT FROM ${currentAgent.name} ---\n${artifact.content}`;
                completedIds.push(currentAgent.id);
                
                // Ask orchestrator for the next agent
                nextAgentId = await invokeOrchestrator(currentContext, completedIds, agents);

            } catch (error: any) {
                const errorMessage = error instanceof Error ? error.message : String(error);
                dispatch({ type: 'SET_AGENT_ERROR', payload: { agentId: currentAgent.id, error: errorMessage } });
                dispatch({ type: 'SET_ERROR', payload: `Simulation failed at agent: ${currentAgent.name}` });
                return;
            }
        }
        
        dispatch({ type: 'SIMULATION_COMPLETE', payload: { success: true } });

    }, [dispatch, agents, generateAgentOutput, invokeOrchestrator]);

    return { runSimulation };
};
