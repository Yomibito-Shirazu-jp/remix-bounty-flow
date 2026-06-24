import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Zap, Brain, MessageSquare } from 'lucide-react';
import Markdown from 'react-markdown';

interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface ChatPanelProps {
  onClose?: () => void;
}

export function ChatPanel({ onClose }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([{
    role: 'model',
    parts: [{ text: "Hello! I'm your Bug Bounty Assistant. I can help with payloads, severity estimation, writing bypass scripts, or explaining Web3/Immunefi concepts. How can I help?" }]
  }]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [mode, setMode] = useState<'general' | 'fast' | 'think'>('general');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const newMessages = [...messages, { role: 'user' as const, parts: [{ text: input }] }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages, mode }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error);

      setMessages([...newMessages, { role: 'model', parts: [{ text: data.text }] }]);
    } catch (err: any) {
      console.error(err);
      setMessages([...newMessages, { role: 'model', parts: [{ text: `Error: ${err.message}` }] }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0f172a] border-l border-slate-800 w-[350px] shrink-0">
      <div className="h-14 px-4 border-b border-slate-800 flex items-center justify-between bg-[#1e293b] shrink-0">
        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-300 flex items-center gap-2">
          <Bot className="w-4 h-4 text-indigo-400" />
          Assistant
        </h2>
        
        <div className="flex bg-slate-900 rounded p-0.5 border border-slate-700">
          <button 
            type="button"
            onClick={() => setMode('fast')}
            title="Fast Response (Flash Lite)"
            className={`p-1 rounded ${mode === 'fast' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Zap className="w-3.5 h-3.5" />
          </button>
          <button 
             type="button"
            onClick={() => setMode('general')}
            title="General (Flash)"
            className={`p-1 rounded ${mode === 'general' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
          </button>
          <button 
             type="button"
            onClick={() => setMode('think')}
            title="Deep Analysis (Pro Preview High Thinking)"
            className={`p-1 rounded ${mode === 'think' ? 'bg-indigo-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
          >
            <Brain className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4" ref={scrollRef}>
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 text-sm ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-6 h-6 rounded flex items-center justify-center shrink-0 mt-1 ${msg.role === 'user' ? 'bg-slate-700 text-slate-300' : 'bg-indigo-600/20 border border-indigo-500/30 text-indigo-400'}`}>
              {msg.role === 'user' ? <User className="w-3 h-3" /> : <Bot className="w-3 h-3" />}
            </div>
            <div className={`flex flex-col max-w-[85%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
              <div className={`p-3 rounded-lg ${msg.role === 'user' ? 'bg-slate-800 text-slate-200 rounded-tr-none' : 'bg-slate-800/50 border border-slate-700 text-slate-300 rounded-tl-none font-mono text-xs leading-relaxed prose prose-invert max-w-none'}`}>
                 {msg.role === 'user' ? (
                    msg.parts[0].text
                 ) : (
                    <Markdown>{msg.parts[0].text}</Markdown>
                 )}
              </div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex gap-3 text-sm">
             <div className="w-6 h-6 rounded flex items-center justify-center shrink-0 mt-1 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400">
              <Bot className="w-3 h-3" />
            </div>
            <div className="p-3 bg-slate-800/50 border border-slate-700 text-slate-400 rounded-lg rounded-tl-none font-mono text-[10px] uppercase tracking-widest flex items-center gap-2">
               <div className="w-3 h-3 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
               {mode === 'think' ? 'Thinking Deeply...' : 'Synthesizing...'}
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-3 border-t border-slate-800 bg-[#1e293b]">
        <div className="relative flex items-end justify-between bg-slate-900 border border-slate-700 rounded p-1 focus-within:ring-1 focus-within:ring-indigo-500">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            className="w-full bg-transparent p-2 text-xs font-mono text-slate-300 outline-none resize-none max-h-[150px] min-h-[40px]"
            placeholder="Ask about bypasses, vectors..."
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
          />
          <button
             type="submit"
             disabled={isLoading || !input.trim()}
             className="shrink-0 m-1 w-7 h-7 flex items-center justify-center bg-indigo-600 text-white rounded hover:bg-indigo-500 disabled:opacity-50 transition-colors"
          >
             <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
