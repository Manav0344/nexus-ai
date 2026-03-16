import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Plus, MessageSquare, Trash2, Pin, PinOff, Edit2,
  ChevronLeft, Wrench, ShieldCheck, LogOut, Sun, Moon,
  Sparkles, Loader2, MoreHorizontal, Download, FolderDown,
  Settings, Search, X, Archive, Tag
} from 'lucide-react';
import { useChat } from '../../context/ChatContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const downloadZip = async (url, filename) => {
  const token = localStorage.getItem('nexus_token');
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error('Export failed');
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
};

function ChatItem({ chat, isActive, onDelete, onRename, onPin, onArchive, onClick }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(chat.title);
  const [showMenu, setShowMenu] = useState(false);
  const [exporting, setExporting] = useState(false);
  const menuRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => { if (editing) inputRef.current?.focus(); }, [editing]);
  useEffect(() => {
    const handler = (e) => { if (!menuRef.current?.contains(e.target)) setShowMenu(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const submitRename = () => { if (title.trim()) onRename(title.trim()); setEditing(false); };

  const handleExport = async () => {
    setExporting(true); setShowMenu(false);
    try {
      const safe = chat.title.replace(/[^a-z0-9]/gi, '_').toLowerCase().substring(0, 30);
      await downloadZip(`${API_URL}/export/chat/${chat._id}`, `nexusai_${safe}.zip`);
    } catch (err) { alert('Export failed: ' + err.message); }
    finally { setExporting(false); }
  };

  return (
    <div
      className={`group relative flex items-center gap-2 px-2 py-2 rounded-lg cursor-pointer text-sm transition-all duration-150
        ${isActive ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60 hover:text-gray-900 dark:hover:text-gray-200'}`}
      onClick={!editing ? onClick : undefined}
    >
      {chat.isPinned
        ? <Pin className="w-3.5 h-3.5 shrink-0 text-brand-500" />
        : <MessageSquare className="w-3.5 h-3.5 shrink-0 opacity-50" />}

      {editing ? (
        <input ref={inputRef} value={title} onChange={e => setTitle(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') submitRename(); if (e.key === 'Escape') setEditing(false); }}
          onBlur={submitRename}
          className="flex-1 bg-transparent outline-none text-sm min-w-0"
          onClick={e => e.stopPropagation()} />
      ) : (
        <span className="flex-1 truncate text-xs leading-5">{chat.title || 'New Chat'}</span>
      )}

      {exporting && <Loader2 className="w-3 h-3 animate-spin text-brand-500 shrink-0" />}

      {!editing && !exporting && (
        <div className="relative" ref={menuRef}>
          <button
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-opacity"
            onClick={e => { e.stopPropagation(); setShowMenu(!showMenu); }}>
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 top-6 z-50 w-44 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1 animate-fade-in">
              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={e => { e.stopPropagation(); setEditing(true); setShowMenu(false); }}>
                <Edit2 className="w-3 h-3" /> Rename
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={e => { e.stopPropagation(); onPin(); setShowMenu(false); }}>
                {chat.isPinned ? <><PinOff className="w-3 h-3" /> Unpin</> : <><Pin className="w-3 h-3" /> Pin</>}
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={e => { e.stopPropagation(); onArchive(); setShowMenu(false); }}>
                <Archive className="w-3 h-3" /> Archive
              </button>
              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-brand-600 dark:text-brand-400 hover:bg-gray-50 dark:hover:bg-gray-800"
                onClick={e => { e.stopPropagation(); handleExport(); }}>
                <Download className="w-3 h-3" /> Export ZIP
              </button>
              <hr className="my-1 border-gray-100 dark:border-gray-800" />
              <button className="w-full flex items-center gap-2 px-3 py-1.5 text-xs text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                onClick={e => { e.stopPropagation(); onDelete(); setShowMenu(false); }}>
                <Trash2 className="w-3 h-3" /> Delete
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ collapsed, onToggle }) {
  const { chats, fetchChats, deleteChat, renameChat, togglePin, archiveChat } = useChat();
  const { user, logout } = useAuth();
  const { toggle: toggleTheme, isDark } = useTheme();
  const navigate = useNavigate();
  const { chatId } = useParams();
  const [exportingAll, setExportingAll] = useState(false);
  const [search, setSearch] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  useEffect(() => { fetchChats(); }, []);

  const handleNew = () => navigate('/');

  const handleExportAll = async () => {
    if (!chats.length) return alert('No chats to export.');
    setExportingAll(true);
    try { await downloadZip(`${API_URL}/export/all`, 'nexusai_all_chats.zip`'); }
    catch (err) { alert('Export failed: ' + err.message); }
    finally { setExportingAll(false); }
  };

  const filtered = search
    ? chats.filter(c => c.title.toLowerCase().includes(search.toLowerCase()))
    : chats;

  const pinnedChats = filtered.filter(c => c.isPinned);
  const regularChats = filtered.filter(c => !c.isPinned);

  if (collapsed) {
    return (
      <div className="h-full w-14 flex flex-col items-center py-3 gap-2 border-r border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950">
        <button onClick={onToggle} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <Sparkles className="w-5 h-5 text-brand-500" />
        </button>
        <button onClick={handleNew} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
          <Plus className="w-4 h-4" />
        </button>
        <button onClick={() => navigate('/tools')} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
          <Wrench className="w-4 h-4" />
        </button>
        <button onClick={() => navigate('/settings')} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400">
          <Settings className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800" style={{ width: 'var(--sidebar-width)' }}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-100 dark:border-gray-800/60">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm text-gray-900 dark:text-white">NexusAI</span>
        </div>
        <div className="flex items-center gap-1">
          <button onClick={() => setShowSearch(!showSearch)} className="btn-ghost p-1.5">
            <Search className="w-3.5 h-3.5" />
          </button>
          <button onClick={onToggle} className="btn-ghost p-1.5">
            <ChevronLeft className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Search bar */}
      {showSearch && (
        <div className="px-2 py-2 border-b border-gray-100 dark:border-gray-800">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search chats..."
              className="w-full pl-8 pr-8 py-1.5 text-xs rounded-lg bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 outline-none focus:border-brand-400"
              autoFocus
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2">
                <X className="w-3 h-3 text-gray-400" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* New chat */}
      <div className="p-2">
        <button onClick={handleNew}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium transition-colors">
          <Plus className="w-4 h-4" /> New chat
        </button>
      </div>

      {/* Chat list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-3">
        {pinnedChats.length > 0 && (
          <div>
            <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider px-2 py-1">📌 Pinned</p>
            <div className="space-y-0.5">
              {pinnedChats.map(chat => (
                <ChatItem key={chat._id} chat={chat} isActive={chatId === chat._id}
                  onClick={() => navigate(`/chat/${chat._id}`)}
                  onDelete={() => deleteChat(chat._id)}
                  onRename={t => renameChat(chat._id, t)}
                  onPin={() => togglePin(chat._id)}
                  onArchive={() => archiveChat(chat._id)} />
              ))}
            </div>
          </div>
        )}

        {regularChats.length > 0 && (
          <div>
            {pinnedChats.length > 0 && <p className="text-[10px] font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider px-2 py-1">Recent</p>}
            <div className="space-y-0.5">
              {regularChats.map(chat => (
                <ChatItem key={chat._id} chat={chat} isActive={chatId === chat._id}
                  onClick={() => navigate(`/chat/${chat._id}`)}
                  onDelete={() => deleteChat(chat._id)}
                  onRename={t => renameChat(chat._id, t)}
                  onPin={() => togglePin(chat._id)}
                  onArchive={() => archiveChat(chat._id)} />
              ))}
            </div>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-8 text-gray-400 dark:text-gray-600">
            <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-xs">{search ? 'No chats match your search' : 'No chats yet'}</p>
          </div>
        )}
      </div>

      {/* Bottom nav */}
      <div className="border-t border-gray-100 dark:border-gray-800 p-2 space-y-0.5">
        <button onClick={() => navigate('/tools')} className="btn-ghost w-full justify-start text-xs gap-2">
          <Wrench className="w-4 h-4" /> AI Tools
        </button>
        <button onClick={handleExportAll} disabled={exportingAll || !chats.length}
          className="btn-ghost w-full justify-start text-xs gap-2 disabled:opacity-40">
          {exportingAll ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderDown className="w-4 h-4" />}
          {exportingAll ? 'Exporting…' : 'Export All Chats'}
        </button>
        {user?.role === 'admin' && (
          <button onClick={() => navigate('/admin')} className="btn-ghost w-full justify-start text-xs gap-2">
            <ShieldCheck className="w-4 h-4" /> Admin
          </button>
        )}
        <button onClick={toggleTheme} className="btn-ghost w-full justify-start text-xs gap-2">
          {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {isDark ? 'Light mode' : 'Dark mode'}
        </button>
        <button onClick={() => navigate('/settings')} className="btn-ghost w-full justify-start text-xs gap-2">
          <Settings className="w-4 h-4" /> Settings
        </button>
      </div>

      {/* User */}
      <div className="border-t border-gray-100 dark:border-gray-800 p-2">
        <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/60 cursor-pointer group"
          onClick={() => navigate('/settings')}>
          <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-semibold shrink-0">
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-gray-900 dark:text-white truncate">{user?.name}</p>
            <p className="text-[10px] text-gray-400 dark:text-gray-600 truncate">{user?.email}</p>
          </div>
          <button onClick={e => { e.stopPropagation(); logout(); }}
            className="opacity-0 group-hover:opacity-100 p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Sign out">
            <LogOut className="w-3.5 h-3.5 text-gray-500" />
          </button>
        </div>
      </div>
    </div>
  );
}
