
import { useCallback } from 'react';
import type { SettingsState } from '../types';
import { initialSettingsState } from '../state/settingsReducer';

const STORAGE_KEY = 'agentic_settings';

export const useSettingsPersistence = () => {
    const loadSettings = useCallback((): Partial<SettingsState> => {
        try {
            const storedSettings = localStorage.getItem(STORAGE_KEY);
            if (storedSettings) {
                return JSON.parse(storedSettings);
            }
        } catch (error) {
            console.error("Failed to load settings from localStorage", error);
        }
        return initialSettingsState;
    }, []);

    const saveSettings = useCallback((settings: SettingsState) => {
        try {
            // Avoid saving the env key to localStorage
            const settingsToSave = { ...settings };
            if (settingsToSave.apiKeys.gemini === process.env.API_KEY) {
                const otherKeys = { ...settingsToSave.apiKeys };
                delete otherKeys.gemini;
                settingsToSave.apiKeys = otherKeys;
            }
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settingsToSave));
        } catch (error) {
            console.error("Failed to save settings to localStorage", error);
        }
    }, []);

    return { loadSettings, saveSettings };
};
