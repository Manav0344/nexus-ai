import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Code2, Bug, FileText, Image, BookOpen, Upload,
  ArrowLeft, Menu, X
} from 'lucide-react';
import Sidebar from '../components/layout/Sidebar';
import CodeGenerator from '../components/tools/CodeGenerator';
import CodeDebugger from '../components/tools/CodeDebugger';
import TextSummarizer from '../components/tools/TextSummarizer';
import ImageGenerator from '../components/tools/ImageGenerator';
import CodeExplainer from '../components/tools/CodeExplainer';
import FileAnalyzer from '../components/tools/FileAnalyzer';

const TOOLS = [
  { id: 'code-gen', label: 'Code Generator', icon: Code2, color: 'blue', component: CodeGenerator, desc: 'Generate code from description' },
  { id: 'debugger', label: 'Code Debugger', icon: Bug, color: 'red', component: CodeDebugger, desc: 'Find and fix bugs' },
  { id: 'explainer', label: 'Code Explainer', icon: BookOpen, color: 'amber', component: CodeExplainer, desc: 'Understand any code' },
  { id: 'summarizer', label: 'Text Summarizer', icon: FileText, color: 'green', component: TextSummarizer, desc: 'Summarize long text' },
  { id: 'image-gen', label: 'Image Generator', icon: Image, color: 'purple', component: ImageGenerator, desc: 'Create AI images' },
  { id: 'file-analyzer', label: 'File Analyzer', icon: Upload, color: 'teal', component: FileAnalyzer, desc: 'Analyze PDFs & files' },
];

const COLOR_MAP = {
  blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
  red: 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400',
  amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400',
  green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
  purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
  teal: 'bg-teal-100 dark:bg-teal-900/30 text-teal-600 dark:text-teal-400',
};

export default function ToolsPage() {
  const navigate = useNavigate();
  const { tool: toolParam } = useParams();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [toolsNavOpen, setToolsNavOpen] = useState(false);

  const activeTool = TOOLS.find(t => t.id === toolParam) || null;
  const ActiveComponent = activeTool?.component || null;

  return (
    <div className="h-screen flex overflow-hidden bg-white dark:bg-gray-950">
      {/* Chat sidebar */}
      <div className="hidden lg:block">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(c => !c)} />
      </div>

      {/* Tools content */}
      <div className="flex-1 flex min-w-0">
        {/* Tools nav */}
        <div className={`
          ${toolsNavOpen ? 'block' : 'hidden'} lg:block
          w-64 shrink-0 border-r border-gray-200 dark:border-gray-800 overflow-y-auto
        `}>
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <button onClick={() => navigate('/')} className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white">
                <ArrowLeft className="w-4 h-4" /> Back to Chat
              </button>
              <button className="lg:hidden" onClick={() => setToolsNavOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-gray-400 dark:text-gray-600 uppercase tracking-wider mb-3">AI Tools</p>
            <div className="space-y-1">
              {TOOLS.map(t => (
                <button
                  key={t.id}
                  onClick={() => { navigate(`/tools/${t.id}`); setToolsNavOpen(false); }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left transition-all ${
                    activeTool?.id === t.id
                      ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800/60'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${COLOR_MAP[t.color]}`}>
                    <t.icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">{t.label}</p>
                    <p className="text-[10px] opacity-60 truncate">{t.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main tool area */}
        <div className="flex-1 overflow-y-auto">
          {/* Mobile header */}
          <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-gray-200 dark:border-gray-800 sticky top-0 bg-white dark:bg-gray-950 z-10">
            <button onClick={() => setToolsNavOpen(true)} className="btn-ghost p-1.5">
              <Menu className="w-5 h-5" />
            </button>
            <span className="font-semibold text-sm">{activeTool?.label || 'AI Tools'}</span>
          </div>

          {ActiveComponent ? (
            <div className="max-w-2xl mx-auto p-6">
              <ActiveComponent />
            </div>
          ) : (
            /* Tool grid */
            <div className="p-6 max-w-4xl mx-auto">
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">AI Tools</h1>
                <p className="text-gray-500 dark:text-gray-400">Specialized AI-powered tools for developers and writers</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {TOOLS.map(t => (
                  <button
                    key={t.id}
                    onClick={() => navigate(`/tools/${t.id}`)}
                    className="tool-card text-left group"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${COLOR_MAP[t.color]}`}>
                      <t.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white text-sm mb-1">{t.label}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">{t.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
