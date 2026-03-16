import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check, User, Sparkles, RefreshCw, ThumbsUp, ThumbsDown, Share2 } from 'lucide-react';

function CopyButton({ text, small }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button onClick={handleCopy}
      className={`flex items-center gap-1 text-xs text-gray-400 hover:text-gray-200 transition-colors ${small ? '' : 'px-2 py-1 rounded hover:bg-gray-700'}`}>
      {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
      {!small && (copied ? 'Copied' : 'Copy')}
    </button>
  );
}

function CodeBlock({ children, className }) {
  const lang = className?.replace('language-', '') || 'text';
  const code = String(children).replace(/\n$/, '');
  return (
    <div className="code-block-wrapper">
      <div className="code-block-header">
        <span className="text-xs text-gray-500 dark:text-gray-400 font-mono">{lang}</span>
        <CopyButton text={code} />
      </div>
      <pre className="code-block-body">
        <code className={className}>{children}</code>
      </pre>
    </div>
  );
}

const REACTIONS = ['👍', '👎', '❤️', '⭐', '😂'];

const components = {
  code({ inline, className, children }) {
    if (inline) return <code className={className}>{children}</code>;
    return <CodeBlock className={className}>{children}</CodeBlock>;
  },
  pre({ children }) { return <>{children}</>; },
};

export default function ChatMessage({ message, isStreaming, onRegenerate, onReaction, messageIndex }) {
  const isUser = message.role === 'user';
  const [showReactions, setShowReactions] = useState(false);

  return (
    <div className={`flex gap-3 py-4 group message-enter ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
      )}

      <div className={`max-w-[85%] ${isUser ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
        {isUser ? (
          <div className="bg-brand-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5">
            <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
          </div>
        ) : (
          <div className={`prose-chat flex-1 ${isStreaming ? 'streaming-cursor' : ''}`}>
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
              {message.content}
            </ReactMarkdown>
            {isStreaming && !message.content && (
              <div className="flex items-center gap-1 py-1">
                <span className="typing-dot" /><span className="typing-dot" /><span className="typing-dot" />
              </div>
            )}
          </div>
        )}

        {/* Message actions */}
        {!isStreaming && (
          <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ${isUser ? 'flex-row-reverse' : ''}`}>
            <CopyButton text={message.content} small />

            {!isUser && onRegenerate && (
              <button onClick={onRegenerate}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <RefreshCw className="w-3 h-3" />
              </button>
            )}

            {/* Reactions */}
            <div className="relative">
              <button onClick={() => setShowReactions(!showReactions)}
                className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-xs">
                😊
              </button>
              {showReactions && (
                <div className="absolute bottom-6 left-0 flex gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-1.5 shadow-lg z-10">
                  {REACTIONS.map(r => (
                    <button key={r} onClick={() => { onReaction?.(messageIndex, r); setShowReactions(false); }}
                      className="text-base hover:scale-125 transition-transform px-0.5">
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Reactions display */}
            {message.reactions?.length > 0 && (
              <div className="flex gap-0.5">
                {[...new Set(message.reactions)].map(r => (
                  <span key={r} className="text-xs bg-gray-100 dark:bg-gray-800 rounded-full px-1.5 py-0.5">
                    {r} {message.reactions.filter(x => x === r).length}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {isUser && (
        <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0 mt-0.5">
          <User className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
        </div>
      )}
    </div>
  );
}
