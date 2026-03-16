import React, { useState } from 'react';
import { Image, AlertCircle, ExternalLink } from 'lucide-react';

export default function ImageGenerator() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
          <Image className="w-5 h-5 text-purple-600 dark:text-purple-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Image Generator</h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">AI-powered image generation</p>
        </div>
      </div>

      <div className="p-5 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-900/10">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-1">
              OpenAI API Key Required
            </p>
            <p className="text-sm text-amber-700 dark:text-amber-400 leading-relaxed">
              Image generation uses OpenAI DALL-E 3 which requires an OpenAI API key.
              You are currently using Groq (free) which only supports text generation.
            </p>
          </div>
        </div>
      </div>

      <div className="card p-5 space-y-4">
        <p className="text-sm font-medium text-gray-700 dark:text-gray-300">To enable image generation:</p>
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center shrink-0 font-bold">1</span>
            <div>
              <p className="text-sm text-gray-700 dark:text-gray-300">Get an OpenAI API key</p>
              <a href="https://platform.openai.com/api-keys" target="_blank" rel="noreferrer"
                className="text-xs text-brand-500 hover:underline flex items-center gap-1 mt-0.5">
                platform.openai.com/api-keys <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center shrink-0 font-bold">2</span>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              Add to your <code className="text-xs bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded">.env</code> file:
            </p>
          </div>
          <div className="bg-gray-950 rounded-lg p-3 font-mono text-xs text-green-400">
            OPENAI_API_KEY=sk-your-key-here<br/>
            OPENAI_IMAGE_MODEL=dall-e-3
          </div>
          <div className="flex items-start gap-3">
            <span className="w-6 h-6 rounded-full bg-brand-600 text-white text-xs flex items-center justify-center shrink-0 font-bold">3</span>
            <p className="text-sm text-gray-700 dark:text-gray-300">Restart the backend server</p>
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/10">
        <p className="text-xs text-green-700 dark:text-green-400">
          💡 <strong>Tip:</strong> All other tools (Code Generator, Debugger, Summarizer, File Analyzer) work perfectly with your free Groq API key!
        </p>
      </div>
    </div>
  );
}
