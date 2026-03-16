import React, { useState, useRef } from 'react';
import { Upload, FileText, Loader2, X, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import remarkGfm from 'remark-gfm';

export default function FileAnalyzer() {
  const [file, setFile] = useState(null);
  const [question, setQuestion] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef(null);

  const handleFile = (f) => {
    const allowed = ['.pdf', '.txt', '.md', '.js', '.py', '.json', '.html', '.css'];
    const ext = '.' + f.name.split('.').pop().toLowerCase();
    if (!allowed.includes(ext)) {
      setError(`Unsupported file type. Allowed: ${allowed.join(', ')}`);
      return;
    }
    setFile(f);
    setError('');
  };

  const analyze = async () => {
    if (!file || loading) return;
    setOutput('');
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('file', file);
    if (question.trim()) formData.append('question', question.trim());

    try {
      const token = localStorage.getItem('nexus_token');
      const baseURL = import.meta.env.VITE_API_URL || '/api';
      const response = await fetch(`${baseURL}/upload/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.error || 'Upload failed');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let fullContent = '';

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
              if (data.content) { fullContent += data.content; setOutput(fullContent); }
            } catch {}
          }
        }
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-teal-100 dark:bg-teal-900/30 flex items-center justify-center">
          <Upload className="w-5 h-5 text-teal-600 dark:text-teal-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">File Analyzer</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">Upload PDF, TXT, code files and ask questions</p>
        </div>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); }}
        onClick={() => fileRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
          dragging ? 'border-brand-400 bg-brand-50 dark:bg-brand-900/10' : 'border-gray-200 dark:border-gray-700 hover:border-brand-300'
        }`}
      >
        <input ref={fileRef} type="file" className="hidden"
          accept=".pdf,.txt,.md,.js,.py,.json,.html,.css"
          onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
        {file ? (
          <div className="flex items-center justify-center gap-2">
            <FileText className="w-5 h-5 text-brand-500" />
            <span className="text-sm font-medium text-gray-900 dark:text-white">{file.name}</span>
            <button onClick={e => { e.stopPropagation(); setFile(null); setOutput(''); }}
              className="p-0.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700">
              <X className="w-3.5 h-3.5 text-gray-500" />
            </button>
          </div>
        ) : (
          <>
            <Upload className="w-8 h-8 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
            <p className="text-sm text-gray-500 dark:text-gray-400">Drop file here or click to browse</p>
            <p className="text-xs text-gray-400 dark:text-gray-600 mt-1">PDF, TXT, MD, JS, PY, JSON, HTML, CSS (max 10MB)</p>
          </>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
          Question <span className="text-gray-400 font-normal">(optional)</span>
        </label>
        <input type="text" value={question} onChange={e => setQuestion(e.target.value)}
          placeholder="e.g. What are the main topics? Summarize section 2..."
          className="input-base" />
      </div>

      {error && (
        <div className="flex items-start gap-2 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          {error}
        </div>
      )}

      <button onClick={analyze} disabled={loading || !file} className="btn-primary">
        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
        {loading ? 'Analyzing…' : 'Analyze File'}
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
