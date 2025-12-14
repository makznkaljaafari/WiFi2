import React, { useEffect, useRef, useState } from 'react';
import { LogEntry } from '../types';
import { Filter, Trash2, Terminal as TerminalIcon, AlertCircle, CheckCircle, Info, Bug } from 'lucide-react';

interface TerminalProps {
  logs: LogEntry[];
  className?: string;
}

export const Terminal: React.FC<TerminalProps> = ({ logs, className }) => {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<'ALL' | 'INFO' | 'WARNING' | 'ERROR' | 'SUCCESS'>('ALL');
  const [isAutoScroll, setIsAutoScroll] = useState(true);

  // Filter logs locally for display
  const displayLogs = filter === 'ALL' ? logs : logs.filter(l => l.level === filter);

  useEffect(() => {
    if (isAutoScroll) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs, isAutoScroll, filter]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const isAtBottom = Math.abs(scrollHeight - scrollTop - clientHeight) < 10;
    setIsAutoScroll(isAtBottom);
  };

  const getLevelStyle = (level: string) => {
    switch (level) {
      case 'INFO': return { color: 'text-blue-400', icon: Info };
      case 'WARNING': return { color: 'text-amber-400', icon: AlertCircle };
      case 'ERROR': return { color: 'text-rose-500', icon: Bug };
      case 'SUCCESS': return { color: 'text-emerald-400', icon: CheckCircle };
      default: return { color: 'text-slate-300', icon: Info };
    }
  };

  const getFilterLabel = (f: string) => {
      switch(f) {
          case 'ALL': return 'الكل';
          case 'INFO': return 'معلومات';
          case 'WARNING': return 'تحذير';
          case 'ERROR': return 'خطأ';
          case 'SUCCESS': return 'نجاح';
          default: return f;
      }
  };

  return (
    <div className={`bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex flex-col font-mono text-xs md:text-sm shadow-xl ${className}`}>
      {/* Terminal Header / Toolbar */}
      <div className="bg-slate-900 px-3 py-2 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
           <div className="w-3 h-3 rounded-full bg-rose-500/20 border border-rose-500/50"></div>
           <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50"></div>
           <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
           <span className="text-slate-500 mr-2 text-xs" dir="ltr">root@kali:~/pentest-suite</span>
        </div>
        
        <div className="flex items-center gap-3">
            {/* Filter Tabs */}
            <div className="flex bg-slate-950 rounded-md p-0.5 border border-slate-800">
                {(['ALL', 'INFO', 'SUCCESS', 'WARNING', 'ERROR'] as const).map((f) => (
                    <button
                        key={f}
                        onClick={() => setFilter(f)}
                        className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${
                            filter === f 
                            ? 'bg-slate-800 text-cyan-400 shadow-sm' 
                            : 'text-slate-500 hover:text-slate-300 hover:bg-slate-900'
                        }`}
                    >
                        {getFilterLabel(f)}
                    </button>
                ))}
            </div>
            
            <div className="h-4 w-px bg-slate-800"></div>

             <button 
                className="flex items-center gap-1 text-[10px] text-slate-500 hover:text-rose-400 transition-colors px-2"
                title="مسح المخرجات"
             >
                <Trash2 size={12} />
                <span className="hidden md:inline">مسح</span>
             </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div 
        className="flex-1 overflow-y-auto p-4 space-y-0.5 h-48 md:h-64 scrollbar-thin scrollbar-thumb-slate-700 relative bg-black/80 font-mono text-[11px] md:text-xs leading-relaxed"
        onScroll={handleScroll}
        dir="ltr"
      >
        {/* Subtle background grid */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none"></div>

        {displayLogs.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-700 select-none">
                <TerminalIcon size={32} className="mb-2 opacity-50" />
                <p>مخرجات النظام فارغة</p>
            </div>
        ) : (
            displayLogs.map((log, idx) => {
                const style = getLevelStyle(log.level);
                return (
                    <div key={log.id} className="flex gap-2 hover:bg-white/5 p-1 -mx-2 px-4 transition-colors group">
                        <span className="text-slate-600 shrink-0 select-none opacity-60 w-16 text-right">{log.timestamp.split(' ')[0]}</span>
                        <span className={`font-bold shrink-0 w-16 ${style.color} flex items-center gap-1`}>
                             {log.level}
                        </span>
                        <span className="text-purple-400 shrink-0 hidden md:block w-24 opacity-80 group-hover:opacity-100 transition-opacity">[{log.module}]</span>
                        <span className="text-slate-300 break-all flex-1 font-medium">{log.message}</span>
                    </div>
                );
            })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
};