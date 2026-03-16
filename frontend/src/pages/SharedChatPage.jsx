import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Sparkles, MessageSquare, ExternalLink, Lock } from 'lucide-react';
import api from '../utils/api';
import ChatMessage from '../components/chat/ChatMessage';

export default function SharedChatPage() {
  const { shareId } = useParams();
  const [chat, setChat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/chats/shared/${shareId}`)
      .then(r => setChat(r.data.chat))
      .catch(() => setError('This chat is not available or has been unshared.'))
      .finally(() => setLoading(false));
  }, [shareId]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950">
      <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error) return (
    <div className="min-h-screen flex items-center justify-center bg-white dark:bg-gray-950 px-4">
      <div className="text-center">
        <Lock className="w-12 h-12 text-gray-300 dark:text-gray-700 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Chat Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">{error}</p>
        <Link to="/" className="btn-primary">Go to NexusAI</Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white dark:bg-gray-950">
      {/* Header */}
      <div className="border-b border-gray-200 dark:border-gray-800 px-4 py-3 flex items-center justify-between sticky top-0 bg-white dark:bg-gray-950 z-10">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-brand-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm">NexusAI</span>
          <span className="text-gray-400 dark:text-gray-600">•</span>
          <span className="text-sm text-gray-600 dark:text-gray-400 truncate max-w-[200px]">{chat.title}</span>
        </div>
        <Link to="/" className="btn-primary text-xs py-1.5 px-3 gap-1.5">
          <ExternalLink className="w-3 h-3" /> Try NexusAI
        </Link>
      </div>

      {/* Chat */}
      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 px-3 py-1.5 rounded-full">
            <MessageSquare className="w-3 h-3" />
            {chat.messages.length} messages &nbsp;•&nbsp;
            Shared from NexusAI
          </div>
        </div>

        {chat.messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} messageIndex={i} />
        ))}

        <div className="mt-8 text-center p-6 rounded-2xl border border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900">
          <Sparkles className="w-8 h-8 text-brand-500 mx-auto mb-3" />
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">Continue this conversation</h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">Sign up for free to chat with NexusAI</p>
          <Link to="/auth" className="btn-primary">Get Started Free</Link>
        </div>
      </div>
    </div>
  );
}
