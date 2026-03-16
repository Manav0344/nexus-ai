import React, { useState } from 'react';
import { Bug, Loader2, Play } from 'lucide-react';
import { streamRequest } from '../../utils/api';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

const LANGUAGES = ['javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'go', 'rust', 'php', 'swift', 'bash', 'sql'];

export default function CodeDebugger() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const debug = async () => {
    if (!code.trim() || loading) return;
    setOutput('');
    setLoading(true);
    let content = '';
    await streamRequest('/tools/code/debug', { code, language, error },
      (chunk) => { content += chunk; setOutput(content); },
      () => setLoading(false),
      (err) => { setOutput(`Error: ${err}`); setLoading(false); }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
          <Bug className="w-5 h-5 text-red-600 dark:text-red-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Code Debugger</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Paste your code and get a detailed bug analysis</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Language</label>
        <select value={language} onChange={e => setLanguage(e.target.value)} className="input-base">
          {LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Your Code</label>
        <textarea
          value={code}
          onChange={e => setCode(e.target.value)}
          placeholder="Paste your buggy code here..."
          className="input-base font-mono text-xs min-h-[160px] resize-none"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Error Message <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input
          type="text"
          value={error}
          onChange={e => setError(e.target.value)}
          placeholder="e.g. TypeError: Cannot read property 'map' of undefined"
          className="input-base font-mono text-xs"
        />
      </div>

      <button onClick={debug} disabled={loading || !code.trim()} className="btn-primary">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Bug className="w-4 h-4" />}
        {loading ? 'Analyzing…' : 'Debug Code'}
      </button>

      {output && (
        <div className="mt-4 prose-chat rounded-xl border border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900 overflow-auto max-h-[500px]">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]}>
            {output}
          </ReactMarkdown>
        </div>
      )}
    </div>
  );
}
