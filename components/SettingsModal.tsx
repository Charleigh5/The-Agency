
import React, { useState, useEffect } from 'react';
import { useSettings } from '../state/SettingsProvider';
import type { LLMProviderName, ApiKeys } from '../types';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const PROVIDERS: { id: LLMProviderName; name: string; model: string; placeholder: string; info: string; }[] = [
    { id: 'gemini', name: 'Google Gemini', model: 'gemini-2.5-flash', placeholder: 'Enter your Google AI Studio API Key', info: 'Uses the Gemini family of models.' },
    { id: 'openai', name: 'OpenAI', model: 'gpt-4-turbo', placeholder: 'Enter your OpenAI API Key', info: 'Uses models like GPT-4 (requires key).' },
    { id: 'anthropic', name: 'Anthropic', model: 'claude-3-opus-20240229', placeholder: 'Enter your Anthropic API Key', info: 'Uses Claude models (requires key).' },
    { id: 'openrouter', name: 'OpenRouter', model: 'google/gemini-flash-1.5', placeholder: 'Enter your OpenRouter API Key', info: 'Access a wide range of models.' },
];

const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
    const { settings, setProvider, setApiKey } = useSettings();
    const [selectedProvider, setSelectedProvider] = useState<LLMProviderName>(settings.provider);
    const [localApiKeys, setLocalApiKeys] = useState<ApiKeys>(settings.apiKeys);
    
    useEffect(() => {
        if (isOpen) {
            setSelectedProvider(settings.provider);
            setLocalApiKeys(settings.apiKeys);
        }
    }, [isOpen, settings]);

    const handleSave = () => {
        const selectedProviderInfo = PROVIDERS.find(p => p.id === selectedProvider);
        if (selectedProviderInfo) {
            setProvider(selectedProvider, selectedProviderInfo.model);
        }
        
        (Object.keys(localApiKeys) as LLMProviderName[]).forEach(providerId => {
            const key = localApiKeys[providerId];
            if (key !== undefined) {
                 setApiKey(providerId, key);
            }
        });
        
        onClose();
    };
    
    const handleKeyChange = (provider: LLMProviderName, key: string) => {
        setLocalApiKeys(prev => ({ ...prev, [provider]: key }));
    };

    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm" 
            aria-labelledby="settings-modal-title" 
            role="dialog" 
            aria-modal="true"
        >
            <div 
                className="bg-slate-900 border-2 border-slate-700 rounded-2xl shadow-2xl w-full max-w-2xl m-4"
                onClick={e => e.stopPropagation()}
            >
                <header className="flex items-center justify-between p-4 border-b-2 border-slate-700">
                    <h2 id="settings-modal-title" className="text-2xl font-extrabold text-white">Settings</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors" aria-label="Close">
                        <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </header>

                <div className="p-6 space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold text-cyan-400 mb-2">LLM Provider</h3>
                        <p className="text-sm text-slate-400 mb-4">Select the AI provider to power the simulation. The initial Gemini key is loaded from the environment, but can be overridden here.</p>
                        <div className="grid grid-cols-2 gap-3">
                            {PROVIDERS.map(p => {
                                const isSelected = selectedProvider === p.id;
                                return (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedProvider(p.id)}
                                        className={`p-4 border-2 rounded-lg text-left transition-all ${isSelected ? 'bg-cyan-500/10 border-cyan-500' : 'border-slate-700 hover:border-slate-500'}`}
                                        role="radio"
                                        aria-checked={isSelected}
                                    >
                                        <h4 className="font-bold text-white">{p.name}</h4>
                                        <p className="text-xs text-slate-400">{p.info}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div>
                        <h3 className="text-lg font-semibold text-cyan-400 mb-2">API Keys</h3>
                        <div className="space-y-4">
                            {PROVIDERS.map(p => (
                                <div key={`${p.id}-key`}>
                                    <label htmlFor={`${p.id}-key-input`} className="block text-sm font-medium text-slate-300 mb-1">{p.name} API Key</label>
                                    <input
                                        id={`${p.id}-key-input`}
                                        type="password"
                                        placeholder={p.placeholder}
                                        value={localApiKeys[p.id] || ''}
                                        onChange={(e) => handleKeyChange(p.id, e.target.value)}
                                        className="w-full p-2 bg-gray-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
                                    />
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <footer className="px-6 py-4 border-t-2 border-slate-700 flex justify-end gap-3">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-semibold bg-slate-700/80 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 hover:text-white transition-all">
                        Cancel
                    </button>
                    <button onClick={handleSave} className="px-4 py-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-all">
                        Save Changes
                    </button>
                </footer>
            </div>
        </div>
    );
};

export default SettingsModal;
