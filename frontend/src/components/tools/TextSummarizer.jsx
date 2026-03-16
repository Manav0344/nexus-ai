import React, { useState } from 'react';
import { FileText, Loader2, Play } from 'lucide-react';
import { streamRequest } from '../../utils/api';

const STYLES = [
  { value: 'concise', label: 'Concise', desc: '2–3 sentences' },
  { value: 'detailed', label: 'Detailed', desc: 'Key points list' },
  { value: 'bullets', label: 'Bullets', desc: 'Structured list' },
];

export default function TextSummarizer() {
  const [text, setText] = useState('');
  const [style, setStyle] = useState('concise');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);

  const summarize = async () => {
    if (!text.trim() || loading) return;
    setOutput('');
    setLoading(true);
    let content = '';
    await streamRequest('/tools/summarize', { text, style },
      (chunk) => { content += chunk; setOutput(content); },
      () => setLoading(false),
      (err) => { setOutput(`Error: ${err}`); setLoading(false); }
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
          <FileText className="w-5 h-5 text-green-600 dark:text-green-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Text Summarizer</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Paste any text and get an AI-powered summary</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Summary Style</label>
        <div className="flex gap-2">
          {STYLES.map(s => (
            <button key={s.value} onClick={() => setStyle(s.value)}
              className={`flex-1 py-2 px-3 rounded-lg border text-xs font-medium transition-all ${
                style === s.value
                  ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                  : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
              }`}>
              <div className="font-semibold">{s.label}</div>
              <div className="opacity-70 mt-0.5">{s.desc}</div>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Text to Summarize <span className="text-gray-400 font-normal">({text.length} chars)</span>
        </label>
        <textarea
          value={text}
          onChange={e => setText(e.target.value)}
          placeholder="Paste your article, document, or any text here..."
          className="input-base min-h-[200px] resize-none"
        />
      </div>

      <button onClick={summarize} disabled={loading || !text.trim()} className="btn-primary">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
        {loading ? 'Summarizing…' : 'Summarize'}
      </button>

      {output && (
        <div className="mt-4 p-4 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
          <p className="text-xs font-semibold text-green-700 dark:text-green-400 uppercase tracking-wider mb-2">Summary</p>
          <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">{output}</p>
        </div>
      )}
    </div>
  );
}
