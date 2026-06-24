import React, { useState, useEffect } from 'react';
import { ReportForm } from './components/ReportForm';
import { ReportResult } from './components/ReportResult';
import { ChatPanel } from './components/ChatPanel';
import { ReportData } from './types';
import { auth, loginWithGoogle, logout, db } from './firebase';
import { collection, serverTimestamp, setDoc, doc, onSnapshot, query, orderBy, where } from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { LogIn, LogOut, Save, Shield, Clock } from 'lucide-react';

export default function App() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (u) => setUser(u));
    return unsubAuth;
  }, []);

  useEffect(() => {
    if (!user) {
      setHistory([]);
      return;
    }
    const q = query(
      collection(db, 'reports'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );
    const unsub = onSnapshot(q, (snap) => {
      setHistory(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    }, (err) => {
      console.error(err);
    });
    return unsub;
  }, [user]);

  const handleGenerateReport = async (text: string) => {
    setIsLoading(true);
    setError(null);
    setTimeout(() => {
        setReportData(null);
    }, 50);

    try {
      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json.error || 'Failed to generate report');

      setReportData({ ...json, rawText: text });
      
    } catch (err: any) {
      console.error(err);
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveReport = async () => {
    if (!user || !reportData) return;
    try {
      const reportId = crypto.randomUUID();
      await setDoc(doc(db, 'reports', reportId), {
        title: reportData.title,
        report: reportData.report,
        project: reportData.project || '',
        scope: reportData.scope || '',
        userId: user.uid,
        createdAt: serverTimestamp()
      });
      alert('Saved successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to save');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#0f172a] font-sans text-slate-300 overflow-hidden">
      
      {/* Top Header */}
      <div className="h-14 px-4 bg-[#1e293b] border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="font-bold flex items-center gap-2 tracking-widest text-[#60a5fa]">
          <Shield className="w-5 h-5 text-indigo-500" />
          IMMUNE SYNTHESIZER
        </div>
        <div className="flex items-center gap-4 text-sm font-mono">
          {user ? (
            <>
              <span className="text-slate-400">{user.email}</span>
              {reportData && (
                 <button onClick={handleSaveReport} className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 rounded hover:bg-indigo-600/40 transition-colors">
                   <Save className="w-3.5 h-3.5" /> Save Output
                 </button>
              )}
              <button onClick={logout} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 text-slate-300 rounded border border-slate-700 hover:bg-slate-700 transition">
                <LogOut className="w-3.5 h-3.5" /> Logout
              </button>
            </>
          ) : (
            <button onClick={loginWithGoogle} className="flex items-center gap-1.5 px-4 py-1.5 bg-slate-200 text-slate-900 rounded font-bold hover:bg-white transition">
              <LogIn className="w-3.5 h-3.5" /> Sign in with Google
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        
        {/* Left History & Form Panel */}
        <div className="w-[30%] min-w-[320px] max-w-[450px] h-full border-r border-slate-800 bg-[#1e293b]/50 flex flex-col z-10 shrink-0">
          {user && history.length > 0 && (
            <div className="p-3 border-b border-slate-800 bg-[#0f172a]/50">
               <h3 className="text-[10px] uppercase tracking-widest text-slate-500 mb-2 flex items-center gap-1.5">
                 <Clock className="w-3 h-3" /> Recent Reports
               </h3>
               <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {history.slice(0, 5).map(h => (
                    <button key={h.id} className="whitespace-nowrap px-2 py-1 text-xs bg-slate-800 border border-slate-700 rounded text-slate-300 shrink-0 hover:border-slate-500" onClick={() => setReportData({ title: h.title, report: h.report, missingInfo: [], bountyEstimate: '', duplicateConsideration: '' })}>
                       {h.title.slice(0, 20)}...
                    </button>
                  ))}
               </div>
            </div>
          )}

          <div className="flex-1 overflow-y-auto">
             <ReportForm onSubmit={handleGenerateReport} isLoading={isLoading} />
             
             {error && (
               <div className="m-4 bg-red-900/30 border border-red-500/30 text-red-400 p-3 rounded-lg shadow-[0_0_8px_rgba(239,68,68,0.2)] flex items-start gap-3 text-xs">
                  <div className="mt-0.5">
                     <p className="font-bold uppercase tracking-wider text-[10px] text-red-500">Error generating report</p>
                     <p className="mt-1 leading-relaxed text-red-400/80">{error}</p>
                  </div>
               </div>
             )}
          </div>
        </div>

        {/* Middle Result Panel */}
        <div className="flex-1 h-full z-0 overflow-y-auto">
          <ReportResult data={reportData} isLoading={isLoading} />
        </div>

        {/* Right Chat Panel */}
        <ChatPanel />
      </div>
    </div>
  );
}
