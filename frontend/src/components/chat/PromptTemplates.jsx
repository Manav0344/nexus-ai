import React, { useState } from 'react';
import { Sparkles, X, ChevronRight } from 'lucide-react';

const TEMPLATES = {
  'Writing': [
    { label: 'Write a blog post', prompt: 'Write a detailed blog post about: ' },
    { label: 'Draft a professional email', prompt: 'Write a professional email for: ' },
    { label: 'Write a cover letter', prompt: 'Write a cover letter for a {job_title} position at {company}. My background: ' },
    { label: 'Improve my writing', prompt: 'Improve the following text for clarity, tone, and grammar:\n\n' },
    { label: 'Write a story', prompt: 'Write a short creative story about: ' },
  ],
  'Coding': [
    { label: 'Generate a function', prompt: 'Write a clean, well-commented function in {language} that: ' },
    { label: 'Review my code', prompt: 'Review this code for bugs, performance, and best practices:\n\n```\n\n```' },
    { label: 'Explain this code', prompt: 'Explain what this code does step by step:\n\n```\n\n```' },
    { label: 'Write unit tests', prompt: 'Write comprehensive unit tests for this code:\n\n```\n\n```' },
    { label: 'Fix this bug', prompt: 'Fix this bug. Error message: {error}\n\nCode:\n```\n\n```' },
  ],
  'Analysis': [
    { label: 'Summarize text', prompt: 'Summarize the following text in 3-5 bullet points:\n\n' },
    { label: 'Compare options', prompt: 'Compare and contrast the following options with pros and cons:\n\n' },
    { label: 'SWOT analysis', prompt: 'Perform a SWOT analysis for: ' },
    { label: 'Pros and cons', prompt: 'List the pros and cons of: ' },
  ],
  'Learning': [
    { label: 'Explain a concept', prompt: 'Explain {concept} in simple terms that a beginner can understand. Include examples.' },
    { label: 'Create a study plan', prompt: 'Create a 30-day study plan for learning: ' },
    { label: 'Quiz me', prompt: 'Create 10 quiz questions about: ' },
    { label: 'Give me examples', prompt: 'Give me 5 practical examples of: ' },
  ],
  'Productivity': [
    { label: 'Create an action plan', prompt: 'Create a step-by-step action plan to achieve: ' },
    { label: 'Brainstorm ideas', prompt: 'Brainstorm 10 creative ideas for: ' },
    { label: 'Make a checklist', prompt: 'Create a detailed checklist for: ' },
    { label: 'Solve a problem', prompt: 'Help me solve this problem step by step: ' },
  ],
};

export default function PromptTemplates({ onSelect, onClose }) {
  const [activeCategory, setActiveCategory] = useState('Writing');

  return (
    <div className="absolute bottom-full left-0 right-0 mb-2 mx-4 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl overflow-hidden z-20 max-h-80">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-brand-500" />
          <span className="text-sm font-semibold text-gray-900 dark:text-white">Prompt Templates</span>
        </div>
        <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
          <X className="w-4 h-4 text-gray-500" />
        </button>
      </div>

      <div className="flex h-56">
        {/* Category list */}
        <div className="w-32 border-r border-gray-100 dark:border-gray-800 overflow-y-auto shrink-0">
          {Object.keys(TEMPLATES).map(cat => (
            <button key={cat} onClick={() => setActiveCategory(cat)}
              className={`w-full text-left px-3 py-2.5 text-xs font-medium flex items-center justify-between transition-colors ${
                activeCategory === cat
                  ? 'bg-brand-50 dark:bg-brand-900/20 text-brand-700 dark:text-brand-300'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}>
              {cat}
              {activeCategory === cat && <ChevronRight className="w-3 h-3" />}
            </button>
          ))}
        </div>

        {/* Templates */}
        <div className="flex-1 overflow-y-auto p-2">
          {TEMPLATES[activeCategory].map(t => (
            <button key={t.label} onClick={() => { onSelect(t.prompt); onClose(); }}
              className="w-full text-left px-3 py-2 rounded-lg text-xs hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300 transition-colors">
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
