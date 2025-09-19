
import type { SimulationState, Action } from '../types';
import { AGENT_DATA } from '../constants';

export const initialState: SimulationState = {
  isSimulating: false,
  userPrompt: '',
  currentAgentId: null,
  agentProgress: 0,
  completedAgentIds: [],
  generatedArtifacts: {},
  error: null,
  agentErrors: {},
  simulationSuccess: false,
  agents: AGENT_DATA,
  userAnnotations: {},
  activityLog: [],
  selectedArtifactTitle: null,
  selectedAgent: null,
  currentActivityLog: [],
  currentTaskList: [],
  viewMode: 'canvas',
  isPausedForReview: false,
  reviewCheckpointData: null,
  revisionHistory: {},
};

export const simulationReducer = (state: SimulationState, action: Action): SimulationState => {
  switch (action.type) {
    case 'SET_STATE':
        return action.payload;
    case 'RUN_SIMULATION':
      return {
        ...initialState, // Start from a clean slate but preserve some settings
        agents: state.agents,
        userAnnotations: state.userAnnotations,
        isSimulating: true,
        userPrompt: action.payload,
        activityLog: [{ type: 'status', message: `Simulation started for prompt: "${action.payload}"` }],
      };
    case 'RESET_SIMULATION':
      return {
        ...initialState,
        agents: state.agents, // Keep reordered agents
        userPrompt: state.userPrompt, // Keep original prompt
        userAnnotations: state.userAnnotations, // Keep user annotations
      };
    case 'SET_CURRENT_AGENT':
      return {
        ...state,
        currentAgentId: action.payload,
        agentProgress: 0,
        currentActivityLog: [],
        currentTaskList: [],
      };
    case 'SET_AGENT_PROGRESS':
        return {
            ...state,
            agentProgress: action.payload,
        };
    case 'APPEND_ACTIVITY_LOG': {
        const payload = action.payload;
        let simpleMessage = '';
        if (payload.type === 'status') simpleMessage = payload.message;
        else if (payload.type === 'file') simpleMessage = `Writing file: ${payload.path}`;
        else if (payload.type === 'search') simpleMessage = `Searching for: ${payload.query}`;

        return {
            ...state,
            activityLog: [...state.activityLog, payload],
            currentActivityLog: [...state.currentActivityLog, simpleMessage],
        };
    }
    case 'AGENT_COMPLETE': {
        const { agentId, artifact } = action.payload;
        const agent = state.agents.find(a => a.id === agentId);
        if (!agent) return state;

        const phaseDir = agent.phase.split(' ')[0].toLowerCase().replace('&', '');
        const agentsInPhase = state.agents.filter(a => a.phase === agent.phase);
        const agentPhaseIndex = agentsInPhase.findIndex(a => a.id === agentId);
        const paddedIndex = (agentPhaseIndex + 1).toString().padStart(2, '0');
        const shortName = agent.id;
        const fileExtension = agent.id === 'ux' ? 'html' : 'md';
        const newArtifactTitle = `${phaseDir}/${paddedIndex}-${shortName}-output.${fileExtension}`;
        
        const finalTitle = state.generatedArtifacts[agentId] 
            ? `${phaseDir}/${paddedIndex}-${shortName}-output-${Date.now()}.${fileExtension}` 
            : newArtifactTitle;

        const finalArtifact = { ...artifact, title: finalTitle };

        return {
            ...state,
            completedAgentIds: [...state.completedAgentIds, agentId],
            generatedArtifacts: {
                ...state.generatedArtifacts,
                [agentId]: finalArtifact,
            },
            currentAgentId: null,
            agentProgress: 0,
            selectedArtifactTitle: finalTitle,
            selectedAgent: agent, // Also select the agent who just finished
        };
    }
    case 'SIMULATION_COMPLETE':
        return {
            ...state,
            isSimulating: false,
            currentAgentId: null,
            simulationSuccess: action.payload.success,
        };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isSimulating: false,
        currentAgentId: null,
      };
    case 'SET_AGENT_ERROR':
        return {
            ...state,
            agentErrors: { ...state.agentErrors, [action.payload.agentId]: action.payload.error },
            isSimulating: false,
            currentAgentId: null,
        };
    case 'CLOSE_SUCCESS_NOTIFICATION':
        return {
            ...state,
            simulationSuccess: false,
        };
    case 'UPDATE_ANNOTATION': {
        const { agentId, field, value } = action.payload;
        return {
            ...state,
            userAnnotations: {
                ...state.userAnnotations,
                [agentId]: {
                    ...state.userAnnotations[agentId],
                    [field]: value,
                },
            },
        };
    }
    case 'REORDER_AGENTS': {
        const { draggedId, droppedOnId } = action.payload;
        const agents = [...state.agents];
        const draggedIndex = agents.findIndex(a => a.id === draggedId);
        const droppedOnIndex = agents.findIndex(a => a.id === droppedOnId);
        if (draggedIndex === -1 || droppedOnIndex === -1) return state;

        const [removed] = agents.splice(draggedIndex, 1);
        agents.splice(droppedOnIndex, 0, removed);
        
        return { ...state, agents };
    }
    case 'SELECT_ARTIFACT': {
        const agentId = Object.keys(state.generatedArtifacts).find(id => state.generatedArtifacts[id].title === action.payload);
        const selectedAgent = agentId ? state.agents.find(a => a.id === agentId) : null;
        return {
            ...state,
            selectedArtifactTitle: action.payload,
            selectedAgent: selectedAgent || state.selectedAgent,
        };
    }
    case 'UPDATE_ARTIFACT_CONTENT': {
        const { agentId, newContent } = action.payload;
        if (!state.generatedArtifacts[agentId]) return state;
        return {
            ...state,
            generatedArtifacts: {
                ...state.generatedArtifacts,
                [agentId]: {
                    ...state.generatedArtifacts[agentId],
                    content: newContent,
                }
            }
        };
    }
    case 'SELECT_AGENT': {
        const agent = action.payload;
        if (!agent) return { ...state, selectedAgent: null };
        
        const artifact = state.generatedArtifacts[agent.id];
        return {
            ...state,
            selectedAgent: agent,
            // If the selected agent has an artifact, select it. Otherwise, keep the current selection.
            selectedArtifactTitle: artifact ? artifact.title : state.selectedArtifactTitle,
        };
    }
    case 'SET_VIEW_MODE':
        return { ...state, viewMode: action.payload };
    case 'SET_CURRENT_TASK_LIST':
        return { ...state, currentTaskList: action.payload };
    case 'UPDATE_TASK_COMPLETED': {
        return {
            ...state,
            currentTaskList: state.currentTaskList.map(task => 
                task.text === action.payload.taskText ? { ...task, completed: true } : task
            ),
        };
    }
    case 'PAUSE_FOR_REVIEW':
        return {
            ...state,
            isPausedForReview: true,
            reviewCheckpointData: action.payload,
        };
    case 'RESUME_FROM_REVIEW':
        return {
            ...state,
            isPausedForReview: false,
            reviewCheckpointData: null,
        };
    case 'INCREMENT_REVISION_COUNT': {
        const { agentId } = action.payload;
        return {
            ...state,
            revisionHistory: {
                ...state.revisionHistory,
                [agentId]: (state.revisionHistory[agentId] || 0) + 1,
            },
        };
    }
    default:
      return state;
  }
};
