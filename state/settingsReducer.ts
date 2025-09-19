
import type { SettingsState, SettingsAction } from '../types';

export const initialSettingsState: SettingsState = {
  provider: 'gemini',
  model: 'gemini-2.5-flash',
  apiKeys: {
    gemini: process.env.API_KEY || '',
  },
};

export const settingsReducer = (state: SettingsState, action: SettingsAction): SettingsState => {
  switch (action.type) {
    case 'LOAD_SETTINGS':
      // Merge loaded settings with initial state to ensure all keys are present
      // and the environment variable for Gemini is respected if no key is stored.
      return {
        ...initialSettingsState,
        ...action.payload,
        apiKeys: {
          ...initialSettingsState.apiKeys,
          ...action.payload.apiKeys,
        },
      };
    case 'SET_PROVIDER':
      return {
        ...state,
        provider: action.payload.provider,
        model: action.payload.model,
      };
    case 'SET_API_KEY':
      return {
        ...state,
        apiKeys: {
          ...state.apiKeys,
          [action.payload.provider]: action.payload.key,
        },
      };
    default:
      return state;
  }
};
