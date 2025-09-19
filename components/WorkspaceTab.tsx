import React, { useState, useEffect, useRef } from 'react';
import type { UserAnnotation, Subtask, Attachment, Action } from '../types';
import { TrashIcon, FileIcon, PaperclipIcon } from './IconComponents';

const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="mb-8">
    <h3 className="text-lg font-semibold text-cyan-400 mb-3 border-b border-slate-700 pb-2">{title}</h3>
    <div className="space-y-4">{children}</div>
  </div>
);

const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};


interface WorkspaceTabProps {
  agentId: string;
  annotations: Partial<UserAnnotation>;
  dispatch: React.Dispatch<Action>;
}

const WorkspaceTab: React.FC<WorkspaceTabProps> = ({ agentId, annotations, dispatch }) => {
  const [notes, setNotes] = useState(annotations.notes || '');
  const [newSubtask, setNewSubtask] = useState('');
  const [linkedAttachmentIds, setLinkedAttachmentIds] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const subtasks = annotations.subtasks || [];
  const attachments = annotations.attachments || [];

  useEffect(() => {
    setNotes(annotations.notes || '');
  }, [agentId, annotations.notes]);

  // Auto-save notes after 500ms of inactivity
  useEffect(() => {
    const handler = setTimeout(() => {
      if (notes !== (annotations.notes || '')) {
        dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'notes', value: notes } });
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [notes, agentId, dispatch, annotations.notes]);

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSubtask.trim() === '') return;
    const newTask: Subtask = {
      id: Date.now().toString(),
      text: newSubtask.trim(),
      completed: false,
      ...(linkedAttachmentIds.length > 0 && { attachmentIds: linkedAttachmentIds }),
    };
    const updatedSubtasks = [...subtasks, newTask];
    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'subtasks', value: updatedSubtasks } });
    setNewSubtask('');
    setLinkedAttachmentIds([]);
  };

  const handleToggleSubtask = (id: string) => {
    const updatedSubtasks = subtasks.map(task => task.id === id ? { ...task, completed: !task.completed } : task);
    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'subtasks', value: updatedSubtasks } });
  };

  const handleRemoveSubtask = (id: string) => {
    const updatedSubtasks = subtasks.filter(task => task.id !== id);
    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'subtasks', value: updatedSubtasks } });
  };
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files) return;
    const newFiles: Attachment[] = Array.from(event.target.files).map(file => ({
        id: `${file.name}-${file.lastModified}-${file.size}`,
        name: file.name,
        type: file.type,
        size: file.size,
    }));
    const updatedAttachments = [...attachments, ...newFiles];
    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'attachments', value: updatedAttachments } });
    event.target.value = ''; // Reset file input
  };

  const handleRemoveAttachment = (id: string) => {
    const updatedAttachments = attachments.filter(att => att.id !== id);
    // Also remove any links to this attachment from subtasks
    const updatedSubtasks = subtasks.map(task => {
        if (task.attachmentIds?.includes(id)) {
            const newAttachmentIds = task.attachmentIds.filter(attId => attId !== id);
            if (newAttachmentIds.length > 0) {
                return { ...task, attachmentIds: newAttachmentIds };
            }
            // If no attachments left, remove the property
            const newTask = { ...task };
            delete newTask.attachmentIds;
            return newTask;
        }
        return task;
    });

    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'attachments', value: updatedAttachments } });
    dispatch({ type: 'UPDATE_ANNOTATION', payload: { agentId, field: 'subtasks', value: updatedSubtasks } });
  };


  return (
    <div className="p-4 sm:p-6 h-full overflow-y-auto">
      <Section title="Notes">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Add your observations or comments here..."
          className="w-full h-32 p-3 bg-gray-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
          aria-label="Agent notes"
        />
      </Section>

      <Section title="Subtasks">
        <div className="space-y-2">
            {subtasks.map(task => {
                const linkedAttachments = task.attachmentIds
                    ? attachments.filter(a => task.attachmentIds!.includes(a.id))
                    : [];
                return (
                    <div key={task.id} className="flex items-start gap-3 p-2 rounded-md hover:bg-slate-800/50 transition-colors duration-200">
                        <input
                            type="checkbox"
                            checked={task.completed}
                            onChange={() => handleToggleSubtask(task.id)}
                            className="mt-1 h-5 w-5 rounded bg-slate-700 border-slate-500 text-cyan-500 focus:ring-cyan-600 cursor-pointer transition duration-150 flex-shrink-0"
                            aria-labelledby={`subtask-label-${task.id}`}
                        />
                        <div id={`subtask-label-${task.id}`} className="flex-1 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <span className={`transition-colors duration-300 ${task.completed ? 'line-through text-slate-500' : 'text-slate-200'}`}>{task.text}</span>
                            {linkedAttachments.map(attachment => (
                                <span key={attachment.id} className={`inline-flex items-center gap-1.5 text-xs rounded-full px-2 py-0.5 transition-colors duration-300 ${task.completed ? 'bg-slate-800 text-slate-500' : 'bg-slate-700/50 text-slate-400'}`} title={attachment.name}>
                                    <PaperclipIcon className="h-3 w-3 flex-shrink-0" />
                                    <span className="truncate max-w-[120px]">{attachment.name}</span>
                                </span>
                            ))}
                        </div>
                        <button onClick={() => handleRemoveSubtask(task.id)} className="text-slate-500 hover:text-red-400 transition-colors flex-shrink-0" aria-label={`Remove subtask: ${task.text}`}>
                            <TrashIcon />
                        </button>
                    </div>
                );
            })}
        </div>
         <form onSubmit={handleAddSubtask} className="flex flex-col sm:flex-row gap-2 mt-4">
            <input
                type="text"
                value={newSubtask}
                onChange={(e) => setNewSubtask(e.target.value)}
                placeholder="Add a new subtask..."
                className="flex-1 w-full p-2 bg-gray-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors"
            />
            <select
                multiple
                value={linkedAttachmentIds}
                onChange={(e) => {
                    const selectedIds = Array.from(e.target.selectedOptions, option => option.value);
                    setLinkedAttachmentIds(selectedIds);
                }}
                disabled={attachments.length === 0}
                className="p-2 bg-gray-900 border-2 border-slate-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-colors disabled:opacity-50 disabled:cursor-not-allowed sm:max-w-xs h-24"
                aria-label="Link attachments to subtask"
            >
                {attachments.length === 0 ? (
                    <option disabled>No attachments available</option>
                ) : (
                    attachments.map(att => (
                        <option key={att.id} value={att.id}>{att.name}</option>
                    ))
                )}
            </select>

            <button type="submit" className="px-4 py-2 bg-slate-700 text-white font-semibold rounded-lg hover:bg-slate-600 transition-colors">Add</button>
        </form>
      </Section>

      <Section title="Attachments">
        {attachments.length > 0 ? (
            <div className="space-y-2">
            {attachments.map(file => (
                <div key={file.id} className="flex items-center gap-3 p-2 rounded-md bg-slate-800/50 border border-slate-700">
                    <FileIcon className="h-6 w-6 text-slate-400 flex-shrink-0"/>
                    <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium text-slate-300 truncate" title={file.name}>{file.name}</p>
                        <p className="text-xs text-slate-500">{formatBytes(file.size)}</p>
                    </div>
                    <button onClick={() => handleRemoveAttachment(file.id)} className="text-slate-500 hover:text-red-400 transition-colors" aria-label={`Remove attachment: ${file.name}`}>
                        <TrashIcon />
                    </button>
                </div>
            ))}
            </div>
        ) : (
            <div className="text-center text-slate-500 p-4 border-2 border-dashed border-slate-700 rounded-lg">
                No files attached to this agent.
            </div>
        )}
         <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full mt-4 px-4 py-2 bg-transparent border-2 border-dashed border-slate-600 text-slate-400 font-semibold rounded-lg hover:bg-slate-700/50 hover:text-white hover:border-solid hover:border-slate-500 transition-all"
        >
            Add Attachment(s)
        </button>
        <input type="file" ref={fileInputRef} hidden multiple onChange={handleFileChange} />
      </Section>
    </div>
  );
};

export default WorkspaceTab;
