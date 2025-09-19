
import { useState, useEffect } from 'react';
import type { User } from '../types';

const COLORS = [
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#3b82f6', // blue-500
  '#ef4444', // red-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
];

const getRandomColor = () => COLORS[Math.floor(Math.random() * COLORS.length)];

export const useUser = (): User => {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    try {
        const sessionUserJson = sessionStorage.getItem('agentic_user');
        if (sessionUserJson) {
            setUser(JSON.parse(sessionUserJson));
        } else {
            const newUser: User = {
                id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
                color: getRandomColor(),
            };
            sessionStorage.setItem('agentic_user', JSON.stringify(newUser));
            setUser(newUser);
        }
    } catch (error) {
        console.error("Failed to access sessionStorage for user identity:", error);
         const fallbackUser: User = {
            id: `user-fallback-${Date.now()}`,
            color: getRandomColor(),
        };
        setUser(fallbackUser);
    }
  }, []);

  // Return a placeholder user until the real one is loaded from sessionStorage
  return user || { id: 'loading', color: '#6b7280' };
};
