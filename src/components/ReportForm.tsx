import React, { useState } from 'react';
import { Send, Settings, Sparkles } from 'lucide-react';

interface ReportFormProps {
  onSubmit: (text: string) => void;
  isLoading: boolean;
}

export function ReportForm({ onSubmit, isLoading }: ReportFormProps) {
  const [text, setText] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim()) {
      onSubmit(text);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#1e293b]/50 border-r border-slate-800">
      <div className="h-14 p-4 border-b border-slate-800 flex items-center justify-between bg-[#1e293b] shrink-0">
        <div>
          <h1 className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            Synthesizer Input
          </h1>
        </div>
      </div>
      
      <form onSubmit={handleSubmit} className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 flex flex-col">
          <div className="space-y-1.5 flex-1 flex flex-col">
            <label htmlFor="notes" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 flex items-center justify-between">
              <span>Raw Snippet Bin (Bulk Paste Area)</span>
              <span className="px-2 py-0.5 bg-slate-800 rounded font-normal normal-case text-emerald-400 border border-slate-700">Auto-Extracts Project & Scope</span>
            </label>
            <textarea
              id="notes"
              className="w-full flex-1 bg-slate-900 border border-slate-700 rounded p-3 text-xs font-mono focus:ring-1 focus:ring-indigo-500 outline-none text-slate-300 placeholder:text-slate-600 resize-none leading-relaxed"
              placeholder="Paste everything here at once (Ctrl+V)...&#10;Include the target program, scope parameters, HTTP requests, and your chaotic notes.&#10;&#10;e.g.,&#10;Target: example.com / api.example.com&#10;Found XSS on /profile.php&#10;Payload: <script>alert(1)</script>&#10;In the 'bio' parameter. Can steal cookies."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={isLoading}
            />
          </div>
        </div>
        
        <div className="p-4 border-t border-slate-800 bg-[#1e293b]">
          <button
            type="submit"
            disabled={isLoading || !text.trim()}
            className="w-full flex justify-center items-center gap-2 px-4 py-2 bg-indigo-600 text-white text-xs font-bold uppercase tracking-widest rounded hover:bg-indigo-500 focus:outline-none focus:ring-1 focus:ring-offset-1 focus:ring-indigo-500 focus:ring-offset-[#1e293b] disabled:opacity-50 disabled:cursor-not-allowed transition-colors border border-indigo-400/30"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <Settings className="w-3.5 h-3.5 animate-spin" />
                Synthesizing...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                Synthesize Report
                <Send className="w-3.5 h-3.5" />
              </span>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
