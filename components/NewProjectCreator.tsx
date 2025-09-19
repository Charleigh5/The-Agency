
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useProject } from '../state/ProjectContext';
import { useSettings } from '../state/SettingsProvider';
import { PaperclipIcon, MicrophoneIcon, LightbulbIcon, TrashIcon, FileIcon, FolderPlusIcon, PMIcon, DevIcon } from './IconComponents';
import { Type } from '@google/genai';
import type { FileWithRelativePath } from '../types';

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognition extends EventTarget {
  new(): SpeechRecognition;
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: ErrorEvent) => void;
  start: () => void;
  stop: () => void;
}

declare global {
    interface Window {
        SpeechRecognition: typeof SpeechRecognition;
        webkitSpeechRecognition: typeof SpeechRecognition;
    }
}

interface AppIdea {
  title: string;
  description: string;
  keyFeatures: string[];
  targetAudience: string;
}

const TEMPLATES = [
    { 
        name: "To-Do App", 
        prompt: "A simple but elegant to-do list application. It should allow users to add, edit, and delete tasks. Completed tasks should be visually distinct. The app needs a clean, minimalist UI and should be built with React and Tailwind CSS.",
        icon: PMIcon,
        description: "A classic task management app with a clean, minimalist UI."
    },
    { 
        name: "Blog Platform", 
        prompt: "A personal blog platform. It needs a homepage to list all posts with previews, and individual pages for each full post. The design should be modern and readable. Include basic markdown support for post content.",
        icon: FileIcon,
        description: "A modern, readable blog with markdown support."
    },
    { 
        name: "Portfolio Site", 
        prompt: "A professional portfolio website for a software developer. It must have a home page with a bio, a projects section with cards for each project, and a contact form. The design should be sleek and professional, using a dark theme.",
        icon: DevIcon,
        description: "A sleek, dark-themed portfolio to showcase your work."
    },
];

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};


const NewProjectCreator: React.FC = () => {
    const { projectDispatch } = useProject();
    const { llmService, isCurrentProviderConfigured, settings } = useSettings();
    const [prompt, setPrompt] = useState('');
    const [files, setFiles] = useState<File[]>([]);
    const [isDraggingOver, setIsDraggingOver] = useState(false);
    const [isProcessingFiles, setIsProcessingFiles] = useState(false);
    const [isGeneratingIdea, setIsGeneratingIdea] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [speechRecognitionSupported, setSpeechRecognitionSupported] = useState(true);

    const recognitionRef = useRef<SpeechRecognition | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const directoryInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setSpeechRecognitionSupported(false);
            return;
        }
        if (SpeechRecognition) {
            recognitionRef.current = new SpeechRecognition();
            recognitionRef.current.continuous = true;
            recognitionRef.current.interimResults = true;
            recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
                let finalTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        finalTranscript += event.results[i][0].transcript;
                    }
                }
                
                if (finalTranscript) {
                    setPrompt(prev => (prev.trim() ? prev.trim() + ' ' : '') + finalTranscript.trim());
                }
            };

            recognitionRef.current.onend = () => setIsListening(false);
            recognitionRef.current.onerror = (event: ErrorEvent) => {
                console.error("Speech recognition error", event.error);
                alert(`Speech recognition error: ${event.error}. Please check your microphone permissions and try again.`);
                setIsListening(false);
            }
        }
    }, []);

    const toggleListening = () => {
        if (!recognitionRef.current) return;
        if (isListening) {
            recognitionRef.current.stop();
        } else {
            recognitionRef.current.start();
        }
        setIsListening(!isListening);
    };

    const handleFiles = useCallback((incomingFiles: FileList | null) => {
        if (!incomingFiles) return;
        const newFiles = Array.from(incomingFiles);
        
        setFiles(prevFiles => {
            const combined = [...prevFiles];
            const MAX_FILES = 100; // Increased limit for folders
            
            const existingPaths = new Set(combined.filter((f): f is FileWithRelativePath => 'webkitRelativePath' in f).map(f => f.webkitRelativePath));
    
            for (const file of newFiles) {
                if (combined.length >= MAX_FILES) {
                    alert(`Cannot upload more than ${MAX_FILES} files.`);
                    break;
                }
    
                const fileWithRelativePath = file as FileWithRelativePath;
                const relativePath = fileWithRelativePath.webkitRelativePath;
    
                if (relativePath) { // It's from a directory
                    if (!existingPaths.has(relativePath)) {
                        combined.push(file);
                        existingPaths.add(relativePath);
                    }
                } else { // It's a single file
                    if (!combined.some(f => !('webkitRelativePath' in f) && f.name === file.name && f.size === file.size && f.lastModified === file.lastModified)) {
                        combined.push(file);
                    }
                }
            }
            return combined;
        });
    }, []);

    const removeFile = useCallback((fileToRemove: File) => {
        setFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
    }, []);

    const handleCreateProject = useCallback(async () => {
        if (!prompt.trim() && files.length === 0) return;
        setIsProcessingFiles(true);

        let combinedPrompt = prompt.trim();

        try {
            if (files.length > 0) {
                const fileContents = await Promise.all(
                    files.map(file => new Promise<string>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = () => resolve(reader.result as string);
                        reader.onerror = () => reject(`Error reading file: ${file.name}`);
                        reader.readAsText(file);
                    }))
                );

                const fileContext = fileContents.map((content, index) => {
                    const file = files[index] as FileWithRelativePath;
                    const path = file.webkitRelativePath || file.name;
                    return `\n\n---\n### Attached File: ${path}\n---\n${content}`;
                }).join('');
                
                combinedPrompt += fileContext;
            }
            
            // This was a likely source of error. The reducer expects a Project object.
            const newProject = {
                id: Date.now().toString(),
                name: combinedPrompt.substring(0, 50) || 'New Project',
                lastModified: Date.now(),
                status: 'draft',
                // The reducer will fill in the rest of the simulationState from initialState
                simulationState: {} as any, 
            };

            projectDispatch({ type: 'CREATE_PROJECT', payload: { prompt: combinedPrompt, project: newProject } });

        } catch (error) {
            console.error("Error processing files:", error);
            alert("There was an error reading the attached files. Please try again.");
        } finally {
            setIsProcessingFiles(false);
        }
    }, [prompt, files, projectDispatch]);

    const handleGenerateIdea = async () => {
        if (!isCurrentProviderConfigured) {
            alert("Cannot generate an idea. The current AI provider is not configured. Please add an API key in the settings.");
            return;
        };
        setIsGeneratingIdea(true);
        setPrompt(''); // Clear previous prompt while generating
        try {
            const ideaPrompt = `
            Generate a detailed and creative app idea brief. The response MUST be a JSON object with the following structure:
            {
              "title": "A catchy and descriptive name for the app",
              "description": "A one-paragraph summary of the app's purpose and value proposition.",
              "keyFeatures": [
                "A description of the first core feature.",
                "A description of the second core feature.",
                "A description of the third core feature."
              ],
              "targetAudience": "A brief description of the ideal user for this app."
            }
            Do not include any other text or markdown formatting in your response. Be creative.
            `;
    
            const response = await llmService.generateContent({
                model: settings.model,
                prompt: ideaPrompt,
                jsonResponseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        title: { type: Type.STRING },
                        description: { type: Type.STRING },
                        keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                        targetAudience: { type: Type.STRING },
                    }
                },
            });
    
            const idea: AppIdea = JSON.parse(response.text.trim());
    
            const formattedPrompt = `
# Project: ${idea.title}

## Overview
${idea.description}

## Key Features
${idea.keyFeatures.map(f => `- ${f}`).join('\n')}

## Target Audience
${idea.targetAudience}
            `.trim();
    
            setPrompt(formattedPrompt);
        } catch (error) {
            console.error("Failed to generate detailed idea:", error);
            setPrompt("Error: Could not generate a detailed idea. Please check your AI provider configuration and try again.");
        } finally {
            setIsGeneratingIdea(false);
        }
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        // A short timeout prevents flickering when dragging over child elements
        setTimeout(() => setIsDraggingOver(false), 50);
    };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(true); // Keep it true while over the component
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDraggingOver(false);
        handleFiles(e.dataTransfer.files);
    };

    return (
        <div 
            className="w-full max-w-4xl mx-auto p-6 bg-slate-800/50 border border-slate-700 rounded-xl shadow-lg relative transition-all"
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
        >
            {isDraggingOver && (
                <div className="absolute inset-0 bg-cyan-900/50 border-4 border-dashed border-cyan-400 rounded-xl flex items-center justify-center pointer-events-none z-10">
                    <p className="text-2xl font-bold text-cyan-200">Drop files here to attach</p>
                </div>
            )}
            <div className={`transition-opacity ${isDraggingOver ? 'opacity-20' : 'opacity-100'}`}>
                <h2 className="text-2xl font-bold text-center text-cyan-400 mb-4">Create a New Project</h2>
                <p className="text-center text-gray-400 mb-6">Describe your app idea, use a template, or let AI inspire you. The agents will build it.</p>
                <div className="flex flex-col gap-4">
                    <div className="relative">
                        <textarea
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            placeholder="e.g., An app for tracking local coffee shop loyalty cards..."
                            className="w-full h-36 p-3 pr-32 bg-gray-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors resize-y"
                            aria-label="App idea prompt"
                        />
                        <div className="absolute bottom-3 right-3 flex items-center gap-2">
                            <button
                                title="Import folder"
                                onClick={() => directoryInputRef.current?.click()}
                                className="p-2 rounded-full text-slate-400 hover:text-cyan-400 hover:bg-slate-700 transition-colors"
                            >
                                <FolderPlusIcon className="h-5 w-5" />
                            </button>
                            <button
                                title="Attach files"
                                onClick={() => fileInputRef.current?.click()}
                                className="p-2 rounded-full text-slate-400 hover:text-cyan-400 hover:bg-slate-700 transition-colors"
                            >
                                <PaperclipIcon className="h-5 w-5" />
                            </button>
                            <button
                                title={!speechRecognitionSupported ? "Speech recognition not supported by your browser" : (isListening ? "Stop listening" : "Use microphone")}
                                onClick={toggleListening}
                                disabled={!speechRecognitionSupported}
                                className={`p-2 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent ${
                                    isListening
                                    ? 'text-red-500 bg-red-500/20 animate-pulse'
                                    : 'text-slate-400 hover:text-cyan-400 hover:bg-slate-700'
                                }`}
                            >
                                <MicrophoneIcon className="h-5 w-5" />
                            </button>
                        </div>
                    </div>

                    <input
                        type="file"
                        multiple
                        ref={fileInputRef}
                        hidden
                        onChange={(e) => {
                            handleFiles(e.target.files);
                            if(e.target) (e.target as HTMLInputElement).value = ''; // Reset for re-uploading the same file
                        }}
                        accept=".txt,.md,.js,.ts,.html,.css,.json,.py,application/pdf,image/*"
                    />
                    <input
                        type="file"
                        multiple
                        ref={directoryInputRef}
                        hidden
                        onChange={(e) => {
                            handleFiles(e.target.files);
                            if (e.target) e.target.value = '';
                        }}
                        {...{ webkitdirectory: "true" }}
                    />

                    {files.length > 0 && (
                        <div className="space-y-2 max-h-48 overflow-y-auto pr-2">
                            {files.map((file) => {
                                const displayPath = (file as any).webkitRelativePath || file.name;
                                const key = (file as any).webkitRelativePath || `${file.name}-${file.lastModified}`;
                                return (
                                <div key={key} className="flex items-center gap-3 p-2 rounded-md bg-slate-900/50 border border-slate-700 activity-log-item">
                                    <FileIcon className="h-6 w-6 text-slate-400 flex-shrink-0"/>
                                    <div className="flex-1 overflow-hidden">
                                        <p className="text-sm font-medium text-slate-300 truncate" title={displayPath}>{displayPath}</p>
                                        <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
                                    </div>
                                    <button onClick={() => removeFile(file)} className="text-slate-500 hover:text-red-400 transition-colors" aria-label={`Remove file: ${displayPath}`}>
                                        <TrashIcon />
                                    </button>
                                </div>
                            )})}
                        </div>
                    )}

                    <div className="flex justify-center gap-4 pt-2">
                        <button
                            onClick={handleGenerateIdea}
                            disabled={isGeneratingIdea || !isCurrentProviderConfigured}
                            className="px-8 py-3 w-48 flex items-center justify-center bg-slate-600 text-white font-bold rounded-lg shadow-md hover:bg-slate-700 transition-colors duration-300 disabled:opacity-50 disabled:cursor-wait transform active:scale-95"
                        >
                            {isGeneratingIdea ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <LightbulbIcon className="h-5 w-5 mr-2" />
                                    Inspire Me!
                                </>
                            )}
                        </button>
                        <button
                            onClick={handleCreateProject}
                            disabled={(!prompt.trim() && files.length === 0) || isProcessingFiles}
                            className="px-8 py-3 w-48 bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold rounded-lg shadow-md hover:from-cyan-600 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform active:scale-95 flex items-center justify-center"
                        >
                            {isProcessingFiles ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    Processing...
                                </>
                            ) : "Start Simulation"}
                        </button>
                    </div>

                    <div className="mt-6">
                        <h3 className="text-sm font-semibold text-slate-400 mb-3 text-center">Or Start from a Template</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {TEMPLATES.map(template => {
                                const Icon = template.icon;
                                return (
                                    <button
                                        key={template.name}
                                        onClick={() => setPrompt(template.prompt)}
                                        className="p-4 bg-slate-900/50 border-2 border-slate-700 rounded-lg text-left hover:border-cyan-500 hover:bg-slate-800/70 transition-all transform hover:-translate-y-1"
                                    >
                                        <div className="flex items-center gap-3 mb-2">
                                            <Icon className="h-6 w-6 text-cyan-400 flex-shrink-0" />
                                            <h4 className="font-bold text-white">{template.name}</h4>
                                        </div>
                                        <p className="text-xs text-slate-400">{template.description}</p>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default NewProjectCreator;
