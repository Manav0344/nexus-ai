import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../utils/api';

const ChatContext = createContext(null);

export function ChatProvider({ children }) {
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [loading, setLoading] = useState(false);
  const [folders, setFolders] = useState([]);

  const fetchChats = useCallback(async (params = {}) => {
    try {
      const res = await api.get('/chats', { params });
      setChats(res.data.chats);
    } catch (err) { console.error(err); }
  }, []);

  const fetchFolders = useCallback(async () => {
    try {
      const res = await api.get('/chats/folders');
      setFolders(res.data.folders);
    } catch (err) { console.error(err); }
  }, []);

  const fetchChat = useCallback(async (id) => {
    try {
      setLoading(true);
      const res = await api.get(`/chats/${id}`);
      setActiveChat(res.data.chat);
      return res.data.chat;
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, []);

  const createChat = useCallback(async (opts = {}) => {
    const res = await api.post('/chats', opts);
    const chat = res.data.chat;
    setChats(prev => [chat, ...prev]);
    setActiveChat(chat);
    return chat;
  }, []);

  const deleteChat = useCallback(async (id) => {
    await api.delete(`/chats/${id}`);
    setChats(prev => prev.filter(c => c._id !== id));
    if (activeChat?._id === id) setActiveChat(null);
  }, [activeChat]);

  const renameChat = useCallback(async (id, title) => {
    const res = await api.patch(`/chats/${id}/rename`, { title });
    setChats(prev => prev.map(c => c._id === id ? { ...c, title: res.data.chat.title } : c));
    if (activeChat?._id === id) setActiveChat(prev => ({ ...prev, title: res.data.chat.title }));
  }, [activeChat]);

  const togglePin = useCallback(async (id) => {
    const res = await api.patch(`/chats/${id}/pin`);
    setChats(prev => prev.map(c => c._id === id ? { ...c, isPinned: res.data.chat.isPinned } : c)
      .sort((a, b) => (b.isPinned ? 1 : 0) - (a.isPinned ? 1 : 0)));
  }, []);

  const toggleShare = useCallback(async (id) => {
    const res = await api.patch(`/chats/${id}/share`);
    setActiveChat(prev => prev?._id === id ? { ...prev, isShared: res.data.chat.isShared, shareId: res.data.chat.shareId } : prev);
    return res.data;
  }, []);

  const archiveChat = useCallback(async (id) => {
    await api.patch(`/chats/${id}/archive`);
    setChats(prev => prev.filter(c => c._id !== id));
    if (activeChat?._id === id) setActiveChat(null);
  }, [activeChat]);

  const updateTags = useCallback(async (id, tags, folder) => {
    const res = await api.patch(`/chats/${id}/tags`, { tags, folder });
    setChats(prev => prev.map(c => c._id === id ? { ...c, tags: res.data.chat.tags, folder: res.data.chat.folder } : c));
  }, []);

  const addReaction = useCallback(async (chatId, messageIndex, reaction) => {
    await api.patch(`/chats/${chatId}/reaction`, { messageIndex, reaction });
  }, []);

  const clearAll = useCallback(async () => {
    await api.delete('/chats/all');
    setChats([]);
    setActiveChat(null);
  }, []);

  const addMessageToActive = useCallback((message) => {
    setActiveChat(prev => prev ? { ...prev, messages: [...(prev.messages || []), message] } : prev);
  }, []);

  const updateLastMessage = useCallback((content) => {
    setActiveChat(prev => {
      if (!prev) return prev;
      const messages = [...prev.messages];
      if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
        messages[messages.length - 1] = { ...messages[messages.length - 1], content };
      }
      return { ...prev, messages };
    });
  }, []);

  const updateChatTitle = useCallback((id, title) => {
    setChats(prev => prev.map(c => c._id === id ? { ...c, title } : c));
    setActiveChat(prev => prev?._id === id ? { ...prev, title } : prev);
  }, []);

  return (
    <ChatContext.Provider value={{
      chats, activeChat, loading, folders,
      fetchChats, fetchFolders, fetchChat, createChat, deleteChat, renameChat,
      togglePin, toggleShare, archiveChat, updateTags, addReaction,
      clearAll, setActiveChat,
      addMessageToActive, updateLastMessage, updateChatTitle,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export const useChat = () => useContext(ChatContext);
