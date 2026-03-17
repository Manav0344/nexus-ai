import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../utils/api';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [chats, setChats]           = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading]       = useState(false);
  const [folders, setFolders]       = useState([]);

  const activeChatRef = useRef(activeChat);
  const setActiveChatSync = useCallback((chat) => {
    activeChatRef.current = typeof chat === 'function' ? chat(activeChatRef.current) : chat;
    setActiveChat(activeChatRef.current);
  }, []);

  const fetchChats = useCallback(async (params = {}) => {
    try {
      const res = await api.get('/chats', { params });
      setChats(res.data.chats);
    } catch (err) { console.error('fetchChats:', err); }
  }, []);

  const fetchFolders = useCallback(async () => {
    try {
      const res = await api.get('/chats/folders');
      setFolders(res.data.folders);
    } catch (err) { console.error('fetchFolders:', err); }
  }, []);

  const fetchChat = useCallback(async (id) => {
    try {
      setLoading(true);
      const res = await api.get(`/chats/${id}`);
      setActiveChatSync(res.data.chat);
      return res.data.chat;
    } catch (err) { console.error('fetchChat:', err); }
    finally { setLoading(false); }
  }, [setActiveChatSync]);

  const createChat = useCallback(async (opts = {}) => {
    const res  = await api.post('/chats', opts);
    const chat = res.data.chat;
    setChats(prev => [chat, ...prev]);
    setActiveChatSync(chat);
    return chat;
  }, [setActiveChatSync]);

  const deleteChat = useCallback(async (id) => {
    await api.delete(`/chats/${id}`);
    setChats(prev => prev.filter(c => c._id !== id));
    if (activeChatRef.current?._id === id) setActiveChatSync(null);
  }, [setActiveChatSync]);

  const renameChat = useCallback(async (id, title) => {
    const res = await api.patch(`/chats/${id}/rename`, { title });
    setChats(prev => prev.map(c => c._id === id ? { ...c, title: res.data.chat.title } : c));
    if (activeChatRef.current?._id === id) {
      setActiveChatSync(prev => prev ? { ...prev, title: res.data.chat.title } : prev);
    }
  }, [setActiveChatSync]);

  const togglePin = useCallback(async (id) => {
    const res = await api.patch(`/chats/${id}/pin`);
    setChats(prev =>
      prev
        .map(c => c._id === id ? { ...c, isPinned: res.data.chat.isPinned } : c)
        .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0))
    );
  }, []);

  const toggleShare = useCallback(async (id) => {
    const res = await api.patch(`/chats/${id}/share`);
    setActiveChatSync(prev =>
      prev?._id === id
        ? { ...prev, isShared: res.data.chat.isShared, shareId: res.data.chat.shareId }
        : prev
    );
    return res.data;
  }, [setActiveChatSync]);

  const archiveChat = useCallback(async (id) => {
    await api.patch(`/chats/${id}/archive`);
    setChats(prev => prev.filter(c => c._id !== id));
    if (activeChatRef.current?._id === id) setActiveChatSync(null);
  }, [setActiveChatSync]);

  const updateTags = useCallback(async (id, tags, folder) => {
    const res = await api.patch(`/chats/${id}/tags`, { tags, folder });
    setChats(prev => prev.map(c =>
      c._id === id ? { ...c, tags: res.data.chat.tags, folder: res.data.chat.folder } : c
    ));
  }, []);

  const addReaction = useCallback(async (chatId, messageIndex, reaction) => {
    await api.patch(`/chats/${chatId}/reaction`, { messageIndex, reaction });
  }, []);

  const clearAll = useCallback(async () => {
    await api.delete('/chats/all');
    setChats([]);
    setActiveChatSync(null);
  }, [setActiveChatSync]);

  const addMessageToActive = useCallback((message) => {
    setActiveChatSync(prev => {
      if (!prev) return prev;
      return { ...prev, messages: [...(prev.messages || []), message] };
    });
  }, [setActiveChatSync]);

  const updateLastMessage = useCallback((content) => {
    setActiveChatSync(prev => {
      if (!prev) return prev;
      const messages = [...prev.messages];
      const lastIdx  = messages.length - 1;
      if (lastIdx >= 0 && messages[lastIdx].role === 'assistant') {
        messages[lastIdx] = { ...messages[lastIdx], content };
      }
      return { ...prev, messages };
    });
  }, [setActiveChatSync]);

  const updateChatTitle = useCallback((id, title) => {
    setChats(prev => prev.map(c => c._id === id ? { ...c, title } : c));
    setActiveChatSync(prev => prev?._id === id ? { ...prev, title } : prev);
  }, [setActiveChatSync]);

  return (
    <ChatContext.Provider value={{
      chats, activeChat, loading, folders,
      fetchChats, fetchFolders, fetchChat,
      createChat, deleteChat, renameChat,
      togglePin, toggleShare, archiveChat, updateTags, addReaction,
      clearAll,
      setActiveChat: setActiveChatSync,
      addMessageToActive, updateLastMessage, updateChatTitle,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);