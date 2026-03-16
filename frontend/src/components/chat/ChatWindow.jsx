import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Zap, Code2, FileText, Mail, BookOpen, Globe, Lightbulb, Share2, Copy, Check, X } from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import { useChat } from '../../context/ChatContext';
import { streamRequest } from '../../utils/api';

const SUGGESTIONS = [
  { icon: Code2, label: 'Write a React component', prompt: 'Write a React functional component for a responsive card with image, title, description and CTA button.' },
  { icon: Zap, label: 'Explain async/await', prompt: 'Explain JavaScript async/await with clear examples and when to use it vs Promises.' },
  { icon: FileText, label: 'Write an essay', prompt: 'Write a short essay about the impact of artificial intelligence on modern society.' },
  { icon: Mail, label: 'Draft an email', prompt: 'Draft a professional follow-up email after a job interview.' },
  { icon: Globe, label: 'Translate text', prompt: 'Translate the following to Spanish, French, and German: "Hello, how are you today?"' },
  { icon: Lightbulb, label: 'Brainstorm ideas', prompt: 'Give me 10 creative startup ideas in the AI space that could be built by a solo developer.' },
];

function ShareModal({ chat, onClose, onToggle }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = `${window.location.origin}/shared/${chat?.shareId}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 w-full max-w-md mx-4 shadow-2xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900 dark:text-white">Share Chat</h3>
          <button onClick={onClose} className="btn-ghost p-1.5"><X className="w-4 h-4" /></button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
          {chat?.isShared ? 'This chat is publicly shared. Anyone with the link can view it.' : 'Share this chat publicly with a link.'}
        </p>
        {chat?.isShared && (
          <div className="flex gap-2 mb-4">
            <input readOnly value={shareUrl} className="input-base flex-1 text-xs font-mono" />
            <button onClick={copyLink} className="btn-secondary px-3">
              {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <button onClick={onToggle} className={chat?.isShared ? 'btn-danger flex-1' : 'btn-primary flex-1'}>
            {chat?.isShared ? 'Stop Sharing' : 'Share Chat'}
          </button>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
        </div>
      </div>
    </div>
  );
}

export default function ChatWindow() {
  const { activeChat, addMessageToActive, updateLastMessage, updateChatTitle, fetchChats, toggleShare, addReaction } = useChat();
  const [streaming, setStreaming] = useState(false);
  const [activeChatId, setActiveChatId] = useState(activeChat?._id || null);
  const [showShareModal, setShowShareModal] = useState(false);
  const messagesEndRef = useRef(null);
  const abortRef = useRef(false);
  const navigate = useNavigate();

  const messages = activeChat?.messages || [];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, messages[messages.length - 1]?.content]);

  useEffect(() => {
    setActiveChatId(activeChat?._id || null);
  }, [activeChat?._id]);

  const sendMessage = async (text, opts = {}) => {
    if (!text.trim() || streaming) return;
    abortRef.current = false;
    setStreaming(true);

    addMessageToActive({ role: 'user', content: text, createdAt: new Date() });
    addMessageToActive({ role: 'assistant', content: '', createdAt: new Date() });

    let fullContent = '';
    let newChatId = activeChatId;

    await streamRequest(
      '/chats/message',
      { chatId: activeChatId, message: text, ...opts },
      (chunk) => {
        if (abortRef.current) return;
        if (typeof chunk === 'string') { fullContent += chunk; updateLastMessage(fullContent); }
      },
      (data) => {
        if (data.chatId && !newChatId) {
          newChatId = data.chatId;
          setActiveChatId(data.chatId);
          if (!activeChatId) navigate(`/chat/${data.chatId}`, { replace: true });
        }
        if (data.title) updateChatTitle(newChatId || data.chatId, data.title);
        if (!data.partial) { setStreaming(false); fetchChats(); }
      },
      (err) => {
        updateLastMessage(`⚠️ Error: ${err}`);
        setStreaming(false);
      }
    );
    setStreaming(false);
  };

  const handleFileUpload = async (file, question) => {
    if (streaming) return;
    setStreaming(true);
    abortRef.current = false;
    addMessageToActive({ role: 'user', content: `📎 **${file.name}**${question ? `\n\n${question}` : ''}`, createdAt: new Date() });
    addMessageToActive({ role: 'assistant', content: '', createdAt: new Date() });

    try {
      const token = localStorage.getItem('nexus_token');
      const baseURL = import.meta.env.VITE_API_URL || '/api';
      const formData = new FormData();
      formData.append('file', file);
      if (question) formData.append('question', question);

      const response = await fetch(`${baseURL}/upload/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '', fullContent = '';
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const data = JSON.parse(line.slice(6));
              if (data.content) { fullContent += data.content; updateLastMessage(fullContent); }
            } catch {}
          }
        }
      }
    } catch (err) {
      updateLastMessage('❌ Failed to analyze file.');
    }
    setStreaming(false);
  };

  const handleRegenerate = async () => {
    if (!activeChatId || streaming) return;
    setStreaming(true);
    const msgs = [...(activeChat?.messages || [])];
    if (msgs[msgs.length - 1]?.role === 'assistant') {
      updateLastMessage('');
    }
    let fullContent = '';
    await streamRequest(
      `/chats/${activeChatId}/regenerate`,
      {},
      (chunk) => { if (typeof chunk === 'string') { fullContent += chunk; updateLastMessage(fullContent); } },
      () => { setStreaming(false); },
      (err) => { updateLastMessage(`⚠️ ${err}`); setStreaming(false); }
    );
  };

  const handleReaction = async (messageIndex, reaction) => {
    if (activeChatId) await addReaction(activeChatId, messageIndex, reaction);
  };

  const handleToggleShare = async () => {
    if (activeChatId) await toggleShare(activeChatId);
  };

  const handleStop = () => { abortRef.current = true; setStreaming(false); };

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex flex-col">
        <div className="flex-1 flex flex-col items-center justify-center px-4 py-12 animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center mb-5">
            <Sparkles className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">How can I help you?</h2>
          <p className="text-gray-500 dark:text-gray-400 text-sm mb-8">Ask me anything — code, writing, analysis, translation, and more.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 w-full max-w-2xl">
            {SUGGESTIONS.map(({ icon: Icon, label, prompt }) => (
              <button key={label} onClick={() => sendMessage(prompt)}
                className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-brand-400 dark:hover:border-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/10 text-left transition-all group">
                <Icon className="w-4 h-4 text-brand-500 shrink-0" />
                <span className="text-sm text-gray-700 dark:text-gray-300 group-hover:text-brand-700 dark:group-hover:text-brand-300">{label}</span>
              </button>
            ))}
          </div>
        </div>
        <ChatInput onSend={sendMessage} onFileUpload={handleFileUpload} disabled={streaming} isStreaming={streaming} onStop={handleStop} />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Chat header */}
      {activeChat && (
        <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100 dark:border-gray-800 shrink-0">
          <h2 className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate max-w-[60%]">{activeChat.title}</h2>
          <div className="flex items-center gap-1">
            {activeChat.model && (
              <span className="text-xs text-gray-400 dark:text-gray-600 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-full hidden sm:block">
                {activeChat.model}
              </span>
            )}
            <button onClick={() => setShowShareModal(true)}
              className={`btn-ghost p-1.5 text-xs gap-1 ${activeChat.isShared ? 'text-brand-500' : ''}`}>
              <Share2 className="w-3.5 h-3.5" />
              <span className="hidden sm:block">{activeChat.isShared ? 'Shared' : 'Share'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-3xl mx-auto px-4">
          {messages.map((msg, i) => (
            <ChatMessage key={i} message={msg} messageIndex={i}
              isStreaming={streaming && i === messages.length - 1 && msg.role === 'assistant'}
              onRegenerate={i === messages.length - 1 && msg.role === 'assistant' && !streaming ? handleRegenerate : null}
              onReaction={handleReaction}
            />
          ))}
          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      <ChatInput onSend={sendMessage} onFileUpload={handleFileUpload} disabled={streaming} isStreaming={streaming} onStop={handleStop} />

      {showShareModal && (
        <ShareModal chat={activeChat} onClose={() => setShowShareModal(false)} onToggle={handleToggleShare} />
      )}
    </div>
  );
}
