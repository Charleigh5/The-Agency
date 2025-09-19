
import React, { createContext, useContext, useReducer, useEffect, useMemo, useCallback } from 'react';
import type { SettingsState, SettingsAction, LLMProviderName, ApiKeys } from '../types';
import { settingsReducer, initialSettingsState } from './settingsReducer';
import { useSettingsPersistence } from '../hooks/useSettingsPersistence';
import { LLMService } from '../services/llm';

interface SettingsContextProps {
  settings: SettingsState;
  llmService: LLMService;
  isCurrentProviderConfigured: boolean;
  setProvider: (provider: LLMProviderName, model: string) => void;
  setApiKey: (provider: LLMProviderName, key: string) => void;
  dispatch: React.Dispatch<SettingsAction>; // Exposed for more complex actions if needed
}

const SettingsContext = createContext<SettingsContextProps | undefined>(undefined);

export const useSettings = () => {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
};

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, dispatch] = useReducer(settingsReducer, initialSettingsState);
  const { loadSettings, saveSettings } = useSettingsPersistence();

  // Load settings from localStorage on initial mount
  useEffect(() => {
    const loadedSettings = loadSettings();
    dispatch({ type: 'LOAD_SETTINGS', payload: loadedSettings });
  }, [loadSettings]);

  // Save settings to localStorage whenever they change
  useEffect(() => {
    saveSettings(settings);
  }, [settings, saveSettings]);

  const llmService = useMemo(() => {
    return new LLMService(settings.provider, settings.apiKeys);
  }, [settings.provider, settings.apiKeys]);

  const isCurrentProviderConfigured = useMemo(() => {
    return llmService.isConfigured();
  }, [llmService]);

  const setProvider = useCallback((provider: LLMProviderName, model: string) => {
    dispatch({ type: 'SET_PROVIDER', payload: { provider, model } });
  }, []);

  const setApiKey = useCallback((provider: LLMProviderName, key: string) => {
    dispatch({ type: 'SET_API_KEY', payload: { provider, key } });
  }, []);
  
  const contextValue = useMemo(() => ({
    settings,
    llmService,
    isCurrentProviderConfigured,
    setProvider,
    setApiKey,
    dispatch,
  }), [settings, llmService, isCurrentProviderConfigured, setProvider, setApiKey]);

  return (
    <SettingsContext.Provider value={contextValue}>
      {children}
    </SettingsContext.Provider>
  );
};
