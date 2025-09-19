

export type SDLCPhase = 'Planning' | 'Development' | 'QA & Deployment';

// FIX: Export ViewMode type for use in components like ViewModeSwitcher
export type ViewMode = 'canvas' | 'dev' | 'image' | 'compare';

export interface Agent {
  id: string;
  name: string;
  role: string;
  detailedRole: string;
  phase: SDLCPhase;
  description: string;
  knowledgeBase: string[];
  persona: string[];
  rules: string[];
  errorHandling: string[];
  dependencies?: string[];
}

export interface ReasoningItem {
  source_quote: string;
  explanation: string;
}

export interface Artifact {
  title: string;
  content: string;
  timestamp: Date;
  receivedContext: string;
  reasoning?: ReasoningItem[];
}

export interface Subtask {
  id: string;
  text: string;
  completed: boolean;
  attachmentIds?: string[];
}

export interface Attachment {
  id: string;
  name: string;
  type: string;
  size: number;
}

export interface UserAnnotation {
  notes: string;
  subtasks: Subtask[];
  attachments: Attachment[];
}

export interface SearchResult {
  url: string;
  title: string;
  domain: string;
}

export type ActivityLogEntry =
  | { type: 'status'; message: string }
  | { type: 'search'; query: string; results: SearchResult[] }
  | { type: 'file'; operation: 'write'; path: string };


export interface SimulationState {
  isSimulating: boolean;
  userPrompt: string;
  currentAgentId: string | null;
  agentProgress: number;
  completedAgentIds: string[];
  generatedArtifacts: Record<string, Artifact>;
  error: string | null;
  agentErrors: Record<string, string | null>;
  simulationSuccess: boolean;
  agents: Agent[];
  userAnnotations: Record<string, Partial<UserAnnotation>>;
  activityLog: ActivityLogEntry[];
  selectedArtifactTitle: string | null;
  selectedAgent: Agent | null;
  currentActivityLog: string[];
  currentTaskList: { text: string; completed: boolean }[];
  viewMode: ViewMode;
  // State for Human-in-the-Loop (HITL) checkpoints
  isPausedForReview: boolean;
  reviewCheckpointData: { agentId: string; artifact: Artifact } | null;
  // State for controlling feedback loops (e.g., QA -> Dev)
  revisionHistory: Record<string, number>;
}

// --- Project Management Types ---

export type LogoId = 'orbit' | 'shards' | 'weave' | 'hexcore';

export interface Project {
  id: string; // Unique ID, e.g., a timestamp
  name: string; // A user-friendly name, derived from the initial prompt
  lastModified: number; // Timestamp for sorting
  status: 'draft' | 'in-progress' | 'completed' | 'error';
  simulationState: SimulationState; // The complete state of this project's simulation
}

export interface ProjectState {
  projects: Record<string, Project>;
  activeProjectId: string | null;
  currentView: 'dashboard' | 'simulation';
  selectedLogo: LogoId;
}

export type ProjectAction =
  | { type: 'LOAD_PROJECTS'; payload: Record<string, Project> }
  | { type: 'CREATE_PROJECT'; payload: { prompt: string; project: Project } }
  | { type: 'DELETE_PROJECT'; payload: string }
  | { type: 'SET_ACTIVE_PROJECT'; payload: string }
  | { type: 'UPDATE_PROJECT_STATE'; payload: { projectId: string; newState: SimulationState } }
  | { type: 'SYNC_PROJECT'; payload: { projectId: string; project: Project } }
  | { type: 'GO_TO_DASHBOARD' }
  | { type: 'SET_SELECTED_LOGO'; payload: LogoId };


// --- Simulation Action Types ---

export type Action =
  | { type: 'SET_STATE', payload: SimulationState } // For loading a project's state
  | { type: 'RUN_SIMULATION'; payload: string }
  | { type: 'RESET_SIMULATION' }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_CURRENT_AGENT'; payload: string | null }
  | { type: 'SET_AGENT_PROGRESS'; payload: number }
  | { type: 'AGENT_COMPLETE'; payload: { agentId: string; artifact: Artifact } }
  | { type: 'SIMULATION_COMPLETE'; payload: { success: boolean } }
  | { type: 'CLOSE_SUCCESS_NOTIFICATION' }
  | { type: 'UPDATE_ANNOTATION'; payload: { agentId: string; field: keyof UserAnnotation; value: UserAnnotation[keyof UserAnnotation] } }
  | { type: 'SET_AGENT_ERROR'; payload: { agentId: string; error: string } }
  | { type: 'REORDER_AGENTS'; payload: { draggedId: string; droppedOnId: string } }
  | { type: 'APPEND_ACTIVITY_LOG'; payload: ActivityLogEntry }
  | { type: 'SELECT_ARTIFACT'; payload: string | null }
  | { type: 'UPDATE_ARTIFACT_CONTENT'; payload: { agentId: string; newContent: string } }
  | { type: 'SELECT_AGENT'; payload: Agent | null }
  | { type: 'SET_VIEW_MODE'; payload: ViewMode }
  | { type: 'SET_CURRENT_TASK_LIST'; payload: { text: string; completed: boolean }[] }
  | { type: 'UPDATE_TASK_COMPLETED'; payload: { taskText: string } }
  // Actions for HITL checkpoints
  | { type: 'PAUSE_FOR_REVIEW'; payload: { agentId: string; artifact: Artifact } }
  | { type: 'RESUME_FROM_REVIEW' }
  // Action for feedback loop control
  | { type: 'INCREMENT_REVISION_COUNT'; payload: { agentId: string } };

// --- Settings and LLM Provider Types ---
export type LLMProviderName = 'gemini' | 'openai' | 'anthropic' | 'openrouter';

export type ApiKeys = Partial<Record<LLMProviderName, string>>;

export interface SettingsState {
  provider: LLMProviderName;
  model: string;
  apiKeys: ApiKeys;
}

export type SettingsAction =
  | { type: 'SET_PROVIDER'; payload: { provider: LLMProviderName; model: string } }
  | { type: 'SET_API_KEY'; payload: { provider: LLMProviderName; key: string } }
  // FIX: The payload for LOAD_SETTINGS should be Partial<SettingsState> to match what loadSettings returns.
  | { type: 'LOAD_SETTINGS'; payload: Partial<SettingsState> };

export interface GenerateContentOptions {
    model: string;
    prompt: string;
    systemInstruction?: string;
    jsonResponseSchema?: object;
}

export interface LLMProvider {
    apiKey?: string;
    generateContent(options: GenerateContentOptions): Promise<{ text: string }>;
    isConfigured(): boolean;
}

// --- Collaboration Types ---
export interface User {
  id: string;
  color: string;
}

export interface FileWithRelativePath extends File {
    readonly webkitRelativePath: string;
}
