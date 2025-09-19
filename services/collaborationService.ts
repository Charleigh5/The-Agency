
import type { User, Project } from '../types';

const PRESENCE_KEY = 'agentic_presence';
const PROJECT_SYNC_KEY_PREFIX = 'agentic_project_sync_';
const HEARTBEAT_INTERVAL = 3000; // 3 seconds
const PRESENCE_TIMEOUT = 7000;  // 7 seconds

type PresenceData = Record<string, { color: string; timestamp: number }>;
type ProjectSyncPayload = { state: Project; updatedBy: string; timestamp: number };
type SubscriptionHandler = (projectId: string, projectState: Project) => void;

let heartbeatIntervalId: number | null = null;
let subscriptionHandler: SubscriptionHandler | null = null;

const handleStorageChange = (event: StorageEvent) => {
    if (!event.key || !event.newValue) return;
    
    if (event.key.startsWith(PROJECT_SYNC_KEY_PREFIX)) {
        try {
            const projectId = event.key.substring(PROJECT_SYNC_KEY_PREFIX.length);
            const data: ProjectSyncPayload = JSON.parse(event.newValue);
            
            const sessionUserJson = sessionStorage.getItem('agentic_user');
            if (sessionUserJson) {
                const currentUser: User = JSON.parse(sessionUserJson);
                // Ignore updates from the current user to prevent loops
                if (data.updatedBy !== currentUser.id && subscriptionHandler) {
                    subscriptionHandler(projectId, data.state);
                }
            }
        } catch (error) {
            console.error('Error parsing project sync data from storage:', error);
        }
    }
};

const collaborationService = {
    startHeartbeat: (user: User) => {
        if (heartbeatIntervalId !== null) {
            clearInterval(heartbeatIntervalId);
        }
        
        const updatePresence = () => {
            try {
                const presenceString = localStorage.getItem(PRESENCE_KEY);
                const presence: PresenceData = presenceString ? JSON.parse(presenceString) : {};
                
                // Add or update current user
                presence[user.id] = { color: user.color, timestamp: Date.now() };

                // Clean up stale users
                const now = Date.now();
                Object.keys(presence).forEach(userId => {
                    if (now - presence[userId].timestamp > PRESENCE_TIMEOUT) {
                        delete presence[userId];
                    }
                });

                localStorage.setItem(PRESENCE_KEY, JSON.stringify(presence));
            } catch (error) {
                console.error("Failed to update presence:", error);
            }
        };

        updatePresence(); // Initial update
        heartbeatIntervalId = window.setInterval(updatePresence, HEARTBEAT_INTERVAL);
    },

    stopHeartbeat: () => {
        if (heartbeatIntervalId !== null) {
            clearInterval(heartbeatIntervalId);
            heartbeatIntervalId = null;
        }
    },

    getPresentUsers: (): User[] => {
        try {
            const presenceString = localStorage.getItem(PRESENCE_KEY);
            if (!presenceString) return [];

            const presence: PresenceData = JSON.parse(presenceString);
            const now = Date.now();
            
            // Filter out stale users upon retrieval as well
            return Object.entries(presence)
              .filter(([, data]) => now - data.timestamp <= PRESENCE_TIMEOUT)
              .map(([id, data]) => ({ id, color: data.color }));

        } catch (error) {
            console.error("Failed to get present users:", error);
            return [];
        }
    },

    publish: (projectId: string, projectState: Project, userId: string) => {
        try {
            const payload: ProjectSyncPayload = {
                state: projectState,
                updatedBy: userId,
                timestamp: Date.now(),
            };
            localStorage.setItem(`${PROJECT_SYNC_KEY_PREFIX}${projectId}`, JSON.stringify(payload));
        } catch (error) {
            console.error('Failed to publish project state:', error);
        }
    },

    subscribe: (handler: SubscriptionHandler) => {
        subscriptionHandler = handler;
        window.addEventListener('storage', handleStorageChange);
    },

    unsubscribe: () => {
        subscriptionHandler = null;
        window.removeEventListener('storage', handleStorageChange);
    }
};

export default collaborationService;
