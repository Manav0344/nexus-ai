import React, { useRef, useState } from 'react';
import TextareaAutosize from 'react-textarea-autosize';
import { Send, Paperclip, X, Loader2, StopCircle, ChevronDown, LayoutTemplate } from 'lucide-react';
import VoiceInput from './VoiceInput';
import PromptTemplates from './PromptTemplates';

const MODELS = [
  { value: 'llama-3.3-70b-versatile', label: 'LLaMA 3.3 70B' },
  { value: 'llama-3.1-8b-instant', label: 'LLaMA 3.1 8B (Fast)' },
  { value: 'mixtral-8x7b-32768', label: 'Mixtral 8x7B' },
  { value: 'gemma2-9b-it', label: 'Gemma 2 9B' },
];

export default function ChatInput({ onSend, onFileUpload, disabled, isStreaming, onStop }) {
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [model, setModel] = useState('llama-3.3-70b-versatile');
  const [showModels, setShowModels] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const fileRef = useRef(null);

  const handleSubmit = () => {
    const trimmed = message.trim();
    if (!trimmed && !file) return;
    if (file) {
      onFileUpload?.(file, trimmed);
      setFile(null);
    } else {
      onSend(trimmed, { model });
    }
    setMessage('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (!disabled && !isStreaming) handleSubmit();
    }
  };

  const selectedModel = MODELS.find(m => m.value === model);

  return (
    <div className="p-4">
      <div className="max-w-3xl mx-auto relative">
        {showTemplates && (
          <PromptTemplates
            onSelect={(t) => setMessage(t)}
            onClose={() => setShowTemplates(false)}
          />
        )}

        {file && (
          <div className="flex items-center gap-2 mb-2 px-3 py-2 rounded-lg bg-brand-50 dark:bg-brand-900/20 border border-brand-200 dark:border-brand-800">
            <Paperclip className="w-3.5 h-3.5 text-brand-500 shrink-0" />
            <span className="text-xs text-brand-700 dark:text-brand-300 truncate flex-1">{file.name}</span>
            <button onClick={() => setFile(null)} className="text-brand-400 hover:text-brand-600">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="flex items-end gap-2 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl px-3 py-2 focus-within:border-brand-400 dark:focus-within:border-brand-600 transition-colors">
          {/* File attach */}
          <button onClick={() => fileRef.current?.click()}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shrink-0"
            title="Attach file">
            <Paperclip className="w-4 h-4" />
          </button>
          <button onClick={() => setShowTemplates(!showTemplates)}
            className="p-1.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shrink-0"
            title="Prompt templates">
            <LayoutTemplate className="w-4 h-4" />
          </button>

          <input ref={fileRef} type="file" className="hidden"
            accept=".pdf,.txt,.md,.js,.py,.json,.html,.css"
            onChange={e => { if (e.target.files[0]) setFile(e.target.files[0]); e.target.value = ''; }} />

          {/* Text input */}
          <TextareaAutosize
            value={message}
            onChange={e => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={file ? 'Ask about this file… (optional)' : 'Message NexusAI…'}
            className="flex-1 bg-transparent outline-none resize-none text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 min-h-[20px] max-h-[200px] leading-relaxed py-1"
            minRows={1} maxRows={8} disabled={disabled}
          />

          {/* Model selector */}
          <div className="relative shrink-0">
            <button onClick={() => setShowModels(!showModels)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
              <span className="hidden sm:block max-w-[80px] truncate">{selectedModel?.label}</span>
              <ChevronDown className="w-3 h-3" />
            </button>
            {showModels && (
              <div className="absolute bottom-8 right-0 w-48 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl shadow-lg py-1 z-10">
                {MODELS.map(m => (
                  <button key={m.value} onClick={() => { setModel(m.value); setShowModels(false); }}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${model === m.value ? 'text-brand-600 dark:text-brand-400 font-medium' : 'text-gray-700 dark:text-gray-300'}`}>
                    {m.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Voice input */}
          <VoiceInput onTranscript={(t) => setMessage(prev => prev + (prev ? ' ' : '') + t)} disabled={disabled || isStreaming} />

          {/* Send/Stop */}
          {isStreaming ? (
            <button onClick={onStop}
              className="p-1.5 bg-gray-200 dark:bg-gray-700 hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-600 dark:text-gray-400 hover:text-red-500 rounded-lg transition-colors shrink-0">
              <StopCircle className="w-4 h-4" />
            </button>
          ) : (
            <button onClick={handleSubmit}
              disabled={disabled || (!message.trim() && !file)}
              className="p-1.5 bg-brand-600 hover:bg-brand-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 text-white disabled:text-gray-400 rounded-lg transition-colors shrink-0 disabled:cursor-not-allowed">
              {disabled ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          )}
        </div>

        <p className="text-[10px] text-center text-gray-400 dark:text-gray-600 mt-2">
          NexusAI can make mistakes. Verify important info. &nbsp;•&nbsp; Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
