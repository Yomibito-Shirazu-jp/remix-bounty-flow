import React, { useState } from 'react';
import Markdown from 'react-markdown';
import { ReportData } from '../types';
import { FileText, AlertTriangle, Info, Copy, Check, DollarSign } from 'lucide-react';

interface ReportResultProps {
  data: ReportData | null;
  isLoading: boolean;
}

export function ReportResult({ data, isLoading }: ReportResultProps) {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'report' | 'analysis'>('report');

  const handleCopy = () => {
    if (data?.report) {
      navigator.clipboard.writeText(data.report);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0f172a] h-full p-8">
        <div className="w-12 h-12 border-[3px] border-indigo-900 border-t-indigo-500 rounded-full animate-spin mb-6"></div>
        <h2 className="text-sm font-semibold tracking-widest text-slate-300 uppercase mb-2">Analyzing vulnerabilities...</h2>
        <p className="text-slate-500 text-xs text-center max-w-md font-mono">
          Structuring your notes, evaluating impact, and compiling report.
        </p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#0f172a] h-full p-8 text-center">
        <div className="w-16 h-16 bg-slate-800/30 border border-slate-700/50 rounded-full flex items-center justify-center mb-6">
          <FileText className="w-6 h-6 text-slate-600" />
        </div>
        <h2 className="text-sm font-semibold tracking-widest text-slate-400 uppercase mb-2">No Report Yet</h2>
        <p className="text-slate-500 text-xs max-w-md leading-relaxed font-mono">
          Paste your raw notes on the left and click synthesize. We'll construct a ready-to-submit markdown report and provide impact analysis.
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#0f172a] overflow-hidden">
      <div className="flex border-b border-slate-800 bg-[#1e293b]">
        <button
          onClick={() => setActiveTab('report')}
          className={`px-6 py-4 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 transition-colors relative ${
            activeTab === 'report' ? 'text-white bg-slate-800/50' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          Generated Report
          {activeTab === 'report' && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></span>
          )}
        </button>
        <button
          onClick={() => setActiveTab('analysis')}
          className={`px-6 py-4 font-bold text-[10px] uppercase tracking-widest flex items-center gap-2 transition-colors relative ${
            activeTab === 'analysis' ? 'text-white bg-slate-800/50' : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
          }`}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          Analyzer Summary
          {activeTab === 'analysis' && (
            <span className="absolute bottom-0 left-0 w-full h-[2px] bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.5)]"></span>
          )}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'report' && (
          <div className="max-w-4xl mx-auto">
            <div className="p-3 border-b border-slate-800 flex items-center justify-between mb-4 bg-[#1e293b] rounded-t-lg">
              <div className="flex flex-col px-2 overflow-hidden">
                <h2 className="text-sm font-semibold text-white truncate" title={data.title || "Vulnerability Report"}>{data.title || "Vulnerability Report"}</h2>
                {(data.project || data.scope) && (
                  <div className="flex gap-3 text-[10px] font-mono text-slate-400 mt-1">
                    {data.project && <span>Project: <span className="text-indigo-400">{data.project}</span></span>}
                    {data.scope && <span>Scope: <span className="text-indigo-400">{data.scope}</span></span>}
                  </div>
                )}
              </div>
              <div className="flex gap-2 shrink-0 items-start">
                 <span className="px-2 py-1 bg-slate-700 text-slate-300 text-[10px] rounded uppercase font-bold shrink-0">Draft</span>
                 <button
                   onClick={handleCopy}
                   className="flex items-center gap-2 px-3 py-1 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded hover:bg-indigo-600/30 transition-colors text-[10px] font-bold uppercase tracking-wide shrink-0"
                 >
                   {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                   {copied ? 'Copied!' : 'Export POC'}
                 </button>
              </div>
            </div>
            <div className="prose prose-invert prose-indigo max-w-none text-slate-300 bg-[#1e293b]/30 p-6 rounded-b-lg border border-x-slate-800 border-b-slate-800 border-t-0 shadow-sm text-sm leading-relaxed whitespace-pre-wrap font-mono">
              <Markdown>{data.report}</Markdown>
            </div>
          </div>
        )}

        {activeTab === 'analysis' && (
          <div className="max-w-4xl mx-auto space-y-4">
            
            <div className="bg-[#1e293b] border border-slate-700 rounded-lg flex flex-col overflow-hidden">
              <div className="p-3 border-b border-slate-700 bg-slate-800/50">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Info className="w-3.5 h-3.5" />
                  Requirements Check
                </h3>
              </div>
              <div className="p-4 space-y-3">
                <p className="text-slate-400 text-xs mb-4">
                  Consider adding the following details to strengthen your submission and avoid "Needs More Info" status.
                </p>
                {data.missingInfo && data.missingInfo.length > 0 ? (
                  <div className="space-y-2">
                    {data.missingInfo.map((item, idx) => (
                      <div key={idx} className="flex flex-col bg-slate-900 border border-slate-800 rounded p-3">
                        <div className="flex justify-between items-center mb-1 text-xs">
                          <span className="text-slate-300 font-medium">Missing Evidence</span>
                          <span className="text-[9px] text-amber-500 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 uppercase font-bold tracking-wider">Crucial</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-mono leading-relaxed">{item}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-emerald-400 font-medium text-xs font-mono bg-emerald-500/10 p-3 rounded border border-emerald-500/20">All critical requirements appear satisfied.</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-emerald-900/20 border border-emerald-500/30 rounded-lg p-5">
                <h3 className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <DollarSign className="w-3.5 h-3.5" />
                  Bounty Potential
                </h3>
                <p className="text-emerald-50 text-sm leading-relaxed font-mono">
                  {data.bountyEstimate}
                </p>
                <div className="mt-4 h-1 bg-emerald-900 rounded-full overflow-hidden">
                  <div className="w-2/3 h-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                </div>
              </div>

              <div className="bg-slate-900/50 border border-slate-700 rounded-lg p-5">
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                  Deduplication Radar
                </h3>
                <p className="text-slate-300 text-sm leading-relaxed font-mono">
                  {data.duplicateConsideration}
                </p>
                <div className="mt-4 p-2 bg-slate-800 rounded border border-slate-700">
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-slate-400">Similarity Risk</span>
                    <span className="text-amber-400">Evaluate</span>
                  </div>
                  <div className="h-1 bg-slate-700 rounded-full overflow-hidden">
                    <div className="w-1/2 h-full bg-amber-500"></div>
                  </div>
                </div>
              </div>
            </div>
            
          </div>
        )}
      </div>
    </div>
  );
}
