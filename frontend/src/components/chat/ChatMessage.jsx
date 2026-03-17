import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { Copy, Check, User, Sparkles, RefreshCw } from 'lucide-react';

function CopyButton({ text, small }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = useCallback(() => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [text]);

  return (
    <button
      onClick={handleCopy}
      title="Copy code"
      className={`flex items-center gap-1 text-xs transition-colors
        ${small
          ? 'text-gray-400 hover:text-gray-200'
          : 'px-2 py-1 rounded bg-gray-700/60 hover:bg-gray-600 text-gray-300 hover:text-white'
        }`}
    >
      {copied
        ? <><Check className="w-3 h-3 text-green-400" />{!small && 'Copied'}</>
        : <><Copy className="w-3 h-3" />{!small && 'Copy'}</>
      }
    </button>
  );
}

function CodeBlock({ children, className }) {
  const lang = className?.replace('language-', '') || 'text';
  const code = String(children).replace(/\n$/, '');
  const lineCount = code.split('\n').length;

  return (
    <div className="my-4 rounded-xl border border-gray-700 overflow-hidden shadow-lg w-full">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-800 border-b border-gray-700 shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-400 uppercase tracking-wider">{lang}</span>
          <span className="text-xs text-gray-600">•</span>
          <span className="text-xs text-gray-500">{lineCount} line{lineCount !== 1 ? 's' : ''}</span>
        </div>
        <CopyButton text={code} />
      </div>
      <div
        className="relative bg-gray-950"
        style={{
          maxHeight: lineCount > 50 ? '600px' : lineCount > 20 ? '400px' : 'none',
          overflowY: lineCount > 20 ? 'auto' : 'visible',
        }}
      >
        <pre
          className="overflow-x-auto p-4 text-xs leading-relaxed font-mono text-gray-100 m-0"
          style={{ whiteSpace: 'pre', wordBreak: 'normal', overflowWrap: 'normal' }}
        >
          <code className={className}>{children}</code>
        </pre>
      </div>
    </div>
  );
}

const markdownComponents = {
  pre({ children }) {
    return <>{children}</>;
  },
  code({ node, inline, className, children, ...props }) {
    if (inline) {
      return (
        <code
          className="bg-gray-100 dark:bg-gray-800 text-brand-600 dark:text-brand-400 px-1.5 py-0.5 rounded text-xs font-mono"
          {...props}
        >
          {children}
        </code>
      );
    }
    return <CodeBlock className={className}>{children}</CodeBlock>;
  },
  table({ children }) {
    return (
      <div className="overflow-x-auto my-4 rounded-lg border border-gray-200 dark:border-gray-700">
        <table className="min-w-full text-sm border-collapse">{children}</table>
      </div>
    );
  },
  th({ children }) {
    return (
      <th className="border-b border-gray-200 dark:border-gray-700 px-4 py-2 bg-gray-50 dark:bg-gray-800 font-semibold text-left text-xs uppercase tracking-wider">
        {children}
      </th>
    );
  },
  td({ children }) {
    return (
      <td className="border-b border-gray-100 dark:border-gray-800 px-4 py-2 text-sm">
        {children}
      </td>
    );
  },
  ul({ children }) {
    return <ul className="list-disc list-outside pl-5 my-3 space-y-1.5 text-sm">{children}</ul>;
  },
  ol({ children }) {
    return <ol className="list-decimal list-outside pl-5 my-3 space-y-1.5 text-sm">{children}</ol>;
  },
  li({ children }) {
    return <li className="leading-relaxed">{children}</li>;
  },
  h1({ children }) {
    return <h1 className="text-xl font-bold mt-5 mb-3 first:mt-0 text-gray-900 dark:text-white">{children}</h1>;
  },
  h2({ children }) {
    return <h2 className="text-lg font-semibold mt-4 mb-2 first:mt-0 text-gray-900 dark:text-white">{children}</h2>;
  },
  h3({ children }) {
    return <h3 className="text-base font-semibold mt-3 mb-2 first:mt-0 text-gray-900 dark:text-white">{children}</h3>;
  },
  p({ children }) {
    return <p className="mb-3 last:mb-0 leading-relaxed">{children}</p>;
  },
  blockquote({ children }) {
    return (
      <blockquote className="border-l-4 border-brand-400 pl-4 py-1 italic text-gray-600 dark:text-gray-400 my-3 bg-gray-50 dark:bg-gray-800/50 rounded-r-lg">
        {children}
      </blockquote>
    );
  },
  a({ href, children }) {
    return (
      <a href={href} target="_blank" rel="noreferrer"
        className="text-brand-500 hover:text-brand-600 underline underline-offset-2">
        {children}
      </a>
    );
  },
  hr() {
    return <hr className="border-gray-200 dark:border-gray-700 my-4" />;
  },
  strong({ children }) {
    return <strong className="font-semibold text-gray-900 dark:text-gray-100">{children}</strong>;
  },
};

const REACTIONS = ['👍', '👎', '❤️', '⭐', '😂'];

export default function ChatMessage({
  message,
  isStreaming,
  onRegenerate,
  onReaction,
  messageIndex,
}) {
  const isUser = message.role === 'user';
  const [showReactions, setShowReactions] = useState(false);

  return (
    <div className={`flex gap-3 py-5 group ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-3.5 h-3.5 text-white" />
        </div>
      )}

      <div
        className={`flex flex-col gap-1 ${isUser ? 'items-end max-w-[80%]' : 'items-start w-full min-w-0'}`}
        style={{ minWidth: 0 }}
      >
        {isUser ? (
          <div className="bg-brand-600 text-white rounded-2xl rounded-tr-sm px-4 py-2.5 max-w-full">
            <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">{message.content}</p>
          </div>
        ) : (
          <div
            className="w-full min-w-0 text-sm leading-relaxed text-gray-800 dark:text-gray-200"
            style={{ opacity: 1, transition: 'none' }}
          >
            {isStreaming && !message.content ? (
              <div className="flex items-center gap-1 py-2">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            ) : (
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeHighlight]}
                components={markdownComponents}
              >
                {message.content || ''}
              </ReactMarkdown>
            )}
            {isStreaming && message.content && (
              <span className="inline-block w-1 h-4 bg-brand-500 ml-0.5 animate-pulse rounded-sm align-middle" />
            )}
          </div>
        )}

        {!isStreaming && message.content && (
          <div className={`flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 mt-1 ${isUser ? 'flex-row-reverse' : ''}`}>
            <CopyButton text={message.content} small />

            {!isUser && onRegenerate && (
              <button
                onClick={onRegenerate}
                title="Regenerate response"
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              >
                <RefreshCw className="w-3 h-3" />
              </button>
            )}

            <div className="relative">
              <button
                onClick={() => setShowReactions(v => !v)}
                className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 text-sm transition-colors"
                title="React"
              >
                😊
              </button>
              {showReactions && (
                <div className="absolute bottom-7 left-0 flex gap-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl p-2 shadow-xl z-20 animate-fade-in">
                  {REACTIONS.map(r => (
                    <button
                      key={r}
                      onClick={() => { onReaction?.(messageIndex, r); setShowReactions(false); }}
                      className="text-base hover:scale-125 transition-transform px-0.5 leading-none"
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {message.reactions?.length > 0 && (
              <div className="flex gap-0.5 flex-wrap">
                {[...new Set(message.reactions)].map(r => (
                  <span key={r} className="text-xs bg-gray-100 dark:bg-gray-800 rounded-full px-1.5 py-0.5 leading-none">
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