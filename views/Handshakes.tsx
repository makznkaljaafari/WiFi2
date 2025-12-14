
import React, { useState, useEffect, useRef } from 'react';
import { Handshake } from '../types';
import { Database, Download, Cpu, Trash2, Key, FileText, CheckCircle, Clock, Terminal as TerminalIcon, Shield, Flame } from 'lucide-react';
import { Modal } from '../components/Modal';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

interface HandshakesProps {
  initialHandshakes: Handshake[];
}

export const Handshakes: React.FC<HandshakesProps> = ({ initialHandshakes }) => {
  const { addToast } = useToast();
  const [handshakes, setHandshakes] = useState<Handshake[]>(initialHandshakes);
  
  // Cracking Simulation State
  const [crackingId, setCrackingId] = useState<string | null>(null);
  const [crackLogs, setCrackLogs] = useState<string[]>([]);
  const [isCrackingComplete, setIsCrackingComplete] = useState(false);
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setHandshakes(initialHandshakes);
  }, [initialHandshakes]);

  useEffect(() => {
    terminalRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [crackLogs]);

  const getStatusBadge = (status: Handshake['status']) => {
    switch (status) {
      case 'CRACKED': return <Badge variant="success" pulsing>تم الكسر</Badge>;
      case 'FAILED': return <Badge variant="danger">فشل</Badge>;
      case 'QUEUED': return <Badge variant="warning">في الانتظار</Badge>;
      case 'CRACKING': return <Badge variant="info" pulsing>جاري الكسر</Badge>;
      default: return <Badge variant="neutral">تم الالتقاط</Badge>;
    }
  };

  const startCracking = (id: string, ssid: string) => {
    // In a real application, this would call the API.
    // For now, we removed the simulation, so it just shows a toast or handles real API logic later.
    addToast("وظيفة الكسر تتطلب اتصالاً بالخادم الخلفي", 'info');
  };

  const closeCrackingModal = () => {
    setCrackingId(null);
    setCrackLogs([]);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('هل تريد حذف ملف المصافحة هذا؟')) {
        // Here we would call API to delete
        setHandshakes(prev => prev.filter(hs => hs.id !== id));
        addToast('تم حذف ملف المصافحة (محلياً)', 'info');
    }
  };

  const handleDownload = (ssid: string) => {
      addToast(`جاري طلب تحميل ${ssid}.cap ...`, 'success');
  };

  return (
    <>
        <div className="flex flex-col h-full space-y-4 animate-fade-in">
        <Card className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
                <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                    <Database className="text-purple-400" />
                    قاعدة بيانات المصافحات
                </h2>
                <p className="text-xs text-slate-500 font-mono mt-1">إدارة مصافحات WPA/WPA2/SAE الملتقطة</p>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-400 bg-slate-950 px-4 py-2 rounded-lg border border-slate-800">
                <span>الإجمالي: <strong className="text-white">{handshakes.length}</strong></span>
                <span className="h-4 w-px bg-slate-700"></span>
                <span>تم الكسر: <strong className="text-emerald-400">{handshakes.filter(h => h.status === 'CRACKED').length}</strong></span>
            </div>
        </Card>

        <div className="grid grid-cols-1 gap-4">
            {handshakes.map((hs, idx) => (
            <div 
                key={hs.id} 
                style={{ animationDelay: `${idx * 100}ms` }}
                className={`bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col md:flex-row items-center justify-between gap-4 transition-all group animate-fade-in shadow-lg ${hs.encryption === 'WPA3' ? 'hover:border-indigo-500/30' : 'hover:border-purple-500/30'}`}
            >
                <div className="flex items-center gap-5 w-full md:w-auto">
                    <div className={`h-12 w-12 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 transition-all ${hs.encryption === 'WPA3' ? 'text-indigo-400 group-hover:text-indigo-300 group-hover:border-indigo-500/50' : 'text-slate-400 group-hover:text-purple-400 group-hover:border-purple-500/50'}`}>
                        {hs.encryption === 'WPA3' ? <Flame size={24} /> : <FileText size={24} />}
                    </div>
                    <div className="min-w-0">
                        <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-slate-200 font-bold truncate text-lg">{hs.ssid}</h3>
                            {getStatusBadge(hs.status)}
                        </div>
                        <div className="flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500 font-mono">
                            <span className={`flex items-center gap-1 ${hs.encryption === 'WPA3' ? 'text-indigo-400 font-bold' : ''}`}>
                                <Shield size={10} /> {hs.encryption}
                            </span>
                            <span>BSSID: {hs.bssid}</span>
                            <span>الحجم: {hs.fileSize}</span>
                        </div>
                        {hs.password && (
                            <div className="mt-2 text-sm text-emerald-400 font-mono flex items-center gap-2 bg-emerald-950/20 px-3 py-1 rounded border border-emerald-900/30 w-fit">
                                <Key size={14} /> 
                                <span className="select-all">{hs.password}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto justify-end border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
                    {(hs.status === 'CAPTURED' || hs.status === 'FAILED') && (
                        <Button 
                            variant="primary"
                            size="sm"
                            onClick={() => startCracking(hs.id, hs.ssid)}
                            className={hs.encryption === 'WPA3' ? "bg-indigo-600 hover:bg-indigo-500 shadow-indigo-900/20" : "bg-purple-600 hover:bg-purple-500 shadow-purple-900/20"}
                            icon={<Cpu size={14} />}
                        >
                            كسر
                        </Button>
                    )}
                    <Button 
                        variant="outline"
                        size="sm"
                        onClick={() => handleDownload(hs.ssid)}
                        icon={<Download size={14} />}
                    >
                        .cap
                    </Button>
                    <Button 
                        variant="danger"
                        size="sm"
                        onClick={() => handleDelete(hs.id)}
                        className="bg-transparent hover:bg-rose-950 text-slate-500 hover:text-rose-400 border-transparent hover:border-rose-900"
                        icon={<Trash2 size={14} />}
                    />
                </div>
            </div>
            ))}
            {handshakes.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-slate-500 bg-slate-900/30 border border-slate-800 border-dashed rounded-lg">
                    <Database size={48} className="mb-4 opacity-20" />
                    <p>لم يتم العثور على مصافحات ملتقطة.</p>
                </div>
            )}
        </div>
        </div>
    </>
  );
};
