
import React, { useState } from 'react';
import { LayoutDashboard, Radio, Shield, Database, Settings as SettingsIcon, FileText, Menu, Wifi, ChevronUp, ChevronDown, Terminal as TerminalIcon, LogOut } from 'lucide-react';
import { ViewState, LogEntry } from '../types';
import { Terminal } from './Terminal';

interface LayoutProps {
  currentView: ViewState;
  onViewChange: (view: ViewState) => void;
  logs: LogEntry[];
  children: React.ReactNode;
  onLogout?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ currentView, onViewChange, logs, children, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isTerminalOpen, setIsTerminalOpen] = useState(true);

  const NavItem = ({ view, icon: Icon, label }: { view: ViewState; icon: any; label: string }) => (
    <button
      onClick={() => onViewChange(view)}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all border-l-2 ${
        currentView === view
          ? 'bg-slate-900 text-cyan-400 border-cyan-400'
          : 'text-slate-400 border-transparent hover:bg-slate-900/50 hover:text-slate-200'
      }`}
    >
      <Icon size={18} />
      {isSidebarOpen && <span>{label}</span>}
    </button>
  );

  return (
    <div className="flex h-screen bg-slate-950 overflow-hidden text-slate-200">
      {/* Sidebar */}
      <aside className={`${isSidebarOpen ? 'w-64' : 'w-16'} bg-slate-950 border-r border-slate-800 transition-all duration-300 flex flex-col z-20`}>
        <div className="p-4 flex items-center gap-3 border-b border-slate-800 h-16">
          <Wifi className="text-rose-500 shrink-0" />
          {isSidebarOpen && <span className="font-bold tracking-wider text-slate-100 whitespace-nowrap">جناح الاختراق</span>}
        </div>
        
        <nav className="flex-1 mt-6 space-y-1">
          <NavItem view={ViewState.DASHBOARD} icon={LayoutDashboard} label="لوحة التحكم" />
          <NavItem view={ViewState.SCANNER} icon={Radio} label="الماسح" />
          <NavItem view={ViewState.ATTACKS} icon={Shield} label="الهجمات" />
          <NavItem view={ViewState.HANDSHAKES} icon={Database} label="المصافحات" />
          <NavItem view={ViewState.REPORTS} icon={FileText} label="التقارير" />
          <NavItem view={ViewState.SETTINGS} icon={SettingsIcon} label="الإعدادات" />
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-4">
           {onLogout && (
              <button 
                onClick={onLogout}
                className={`flex items-center gap-3 w-full text-sm font-medium text-slate-500 hover:text-rose-400 transition-colors ${!isSidebarOpen && 'justify-center'}`}
                title="تسجيل الخروج"
              >
                  <LogOut size={18} />
                  {isSidebarOpen && <span>خروج</span>}
              </button>
           )}

          <div className={`flex items-center gap-3 text-slate-500 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            {isSidebarOpen && <span className="text-xs font-mono">النواة: متصل</span>}
          </div>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="h-16 bg-slate-950 border-b border-slate-800 flex items-center justify-between px-6 shrink-0">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-slate-400 hover:text-white">
            <Menu size={20} />
          </button>
          
          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs text-slate-500 font-mono">الواجهة الحالية</span>
              <span className="text-sm font-bold text-emerald-400 font-mono">wlan1mon</span>
            </div>
            <div className="h-8 w-px bg-slate-800 hidden md:block"></div>
            <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-300">
                   root
                </span>
            </div>
          </div>
        </header>

        {/* Dynamic View Area */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-slate-800">
          {children}
        </div>

        {/* Terminal / Status Bar */}
        <div className={`border-t border-slate-800 bg-slate-950 shrink-0 transition-all duration-300 flex flex-col ${isTerminalOpen ? 'h-48' : 'h-10'}`}>
          <div 
            onClick={() => setIsTerminalOpen(!isTerminalOpen)}
            className="flex items-center justify-between px-4 py-2 cursor-pointer hover:bg-slate-900 border-b border-slate-900"
          >
              <div className="flex items-center gap-2 text-xs font-mono text-slate-400 hover:text-white transition-colors">
                <TerminalIcon size={12} /> سجلات النظام
              </div>
              <div className="text-slate-500">
                  {isTerminalOpen ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
              </div>
          </div>
          {isTerminalOpen && (
              <div className="flex-1 overflow-hidden p-2">
                 <Terminal logs={logs} className="h-full border-none shadow-none bg-transparent" />
              </div>
          )}
        </div>
      </main>
    </div>
  );
};
