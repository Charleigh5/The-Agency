
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useUser } from '../hooks/useUser';
import collaborationService from '../services/collaborationService';
import type { User } from '../types';

interface CollaborationContextProps {
  user: User;
  presentUsers: User[];
}

const CollaborationContext = createContext<CollaborationContextProps | undefined>(undefined);

export const useCollaboration = () => {
  const context = useContext(CollaborationContext);
  if (context === undefined) {
    throw new Error('useCollaboration must be used within a CollaborationProvider');
  }
  return context;
};

const PRESENCE_REFRESH_INTERVAL = 3000; // 3 seconds

export const CollaborationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const user = useUser();
  const [presentUsers, setPresentUsers] = useState<User[]>([]);

  useEffect(() => {
    if (user.id !== 'loading') {
      collaborationService.startHeartbeat(user);

      const intervalId = setInterval(() => {
        const users = collaborationService.getPresentUsers();
        // Sort to prevent unnecessary re-renders from order changes
        users.sort((a, b) => a.id.localeCompare(b.id)); 
        setPresentUsers(currentUsers => {
            if(JSON.stringify(currentUsers) !== JSON.stringify(users)) {
                return users;
            }
            return currentUsers;
        });
      }, PRESENCE_REFRESH_INTERVAL);

      // Also listen to storage events for more immediate presence updates
      const handleStorageChange = (event: StorageEvent) => {
          if (event.key === 'agentic_presence') {
              setPresentUsers(collaborationService.getPresentUsers());
          }
      }
      window.addEventListener('storage', handleStorageChange);


      // Initial fetch
      setPresentUsers(collaborationService.getPresentUsers());

      return () => {
        collaborationService.stopHeartbeat();
        clearInterval(intervalId);
        window.removeEventListener('storage', handleStorageChange);
      };
    }
  }, [user]);

  const value = { user, presentUsers };

  return (
    <CollaborationContext.Provider value={value}>
      {children}
    </CollaborationContext.Provider>
  );
};
