import React, { useState } from 'react';
import { Code2, Loader2, Copy, Check, Play } from 'lucide-react';
import { streamRequest } from '../../utils/api';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

const LANGUAGES = ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'swift', 'kotlin', 'sql', 'bash', 'html', 'css'];

export default function CodeGenerator() {
  const [description, setDescription] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generate = async () => {
    if (!description.trim() || loading) return;
    setOutput('');
    setLoading(true);
    let content = '';
    await streamRequest('/tools/code/generate', { description, language },
      (chunk) => { content += chunk; setOutput(content); },
      () => setLoading(false),
      (err) => { setOutput(`Error: ${err}`); setLoading(false); }
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
          <Code2 className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Code Generator</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Describe what you want and get production-ready code</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
          <select value={language} onChange={e => setLanguage(e.target.value)} className="input-base">
            {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="e.g. A function that fetches paginated data from an API with retry logic and error handling..."
            className="input-base min-h-[100px] resize-none"
            onKeyDown={e => { if (e.key === 'Enter' && e.metaKey) generate(); }}
          />
          <p className="text-[10px] text-gray-400 mt-1">⌘+Enter to generate</p>
        </div>
      </div>

      <button onClick={generate} disabled={loading || !description.trim()} className="btn-primary">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
        {loading ? 'Generating…' : 'Generate Code'}
      </button>

      {output && (
        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Output</span>
            <button onClick={handleCopy} className="btn-ghost text-xs py-1 px-2">
              {copied ? <><Check className="w-3 h-3 text-green-500" /> Copied</> : <><Copy className="w-3 h-3" /> Copy</>}
            </button>
          </div>
          <div className="prose-chat rounded-xl border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900 overflow-auto max-h-[500px]">
            <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
              {output}
            </ReactMarkdown>
          </div>
        </div>
      )}
    </div>
  );
}
