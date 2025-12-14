
import React, { useState, useEffect, useRef } from 'react';
import { WifiNetwork, AttackStatus, Handshake, LogEntry } from '../types';
import { Skull, Radio, Activity, Play, Square, AlertTriangle, Terminal as TerminalIcon, Zap, Target, Settings2, Sliders, Flame } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card, CardHeader } from '../components/ui/Card';
import { api } from '../services/api';

interface AttackPanelProps {
  networks: WifiNetwork[];
  onAttackComplete: (handshake: Handshake) => void;
  onSystemLog: (entry: LogEntry) => void;
}

export const AttackPanel: React.FC<AttackPanelProps> = ({ networks, onAttackComplete, onSystemLog }) => {
  const { addToast } = useToast();
  const [selectedNetwork, setSelectedNetwork] = useState<string>('');
  const [selectedClient, setSelectedClient] = useState<string | null>(null);
  const [activeAttacks, setActiveAttacks] = useState<AttackStatus[]>([]);
  const [viewingAttackId, setViewingAttackId] = useState<string | null>(null);
  
  // Attack Configuration State
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [pendingAttackType, setPendingAttackType] = useState<AttackStatus['type'] | null>(null);
  const [attackConfig, setAttackConfig] = useState<any>({});
  const [isBackendConnected, setIsBackendConnected] = useState(false);

  const consoleEndRef = useRef<HTMLDivElement>(null);

  // Check backend status on mount
  useEffect(() => {
      api.checkHealth().then(() => setIsBackendConnected(true)).catch(() => setIsBackendConnected(false));
  }, []);

  // Poll for active attacks from backend
  useEffect(() => {
    let interval: any;
    if (isBackendConnected) {
        interval = setInterval(async () => {
              try {
                  const attacks = await api.getActiveAttacks();
                  setActiveAttacks(attacks);
              } catch(e) {
                  // handle error silently
              }
        }, 800);
    }
    return () => clearInterval(interval);
  }, [isBackendConnected]);

  useEffect(() => {
    consoleEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeAttacks, viewingAttackId]);

  const openAttackConfig = (type: AttackStatus['type']) => {
      if (!selectedNetwork) {
          addToast("يرجى تحديد شبكة مستهدفة أولاً", 'error');
          return;
      }
      const targetNet = networks.find(n => n.bssid === selectedNetwork);
      
      // Basic Validations
      if (type === 'WEP_CRACK' && targetNet?.encryption !== 'WEP') return addToast("يتطلب شبكة WEP", 'error');
      if (type === 'WPA3_SAE' && targetNet?.encryption !== 'WPA3') return addToast("يتطلب شبكة WPA3", 'error');

      setPendingAttackType(type);
      // Set default config based on type
      if (type === 'DEAUTH') setAttackConfig({ packets: 0, reason: 7 }); // 0 = continuous
      else if (type === 'WPA3_SAE') setAttackConfig({ downgradeMethod: 'Beacon Spoofing', intensity: 'Medium' });
      else setAttackConfig({});
      
      setConfigModalOpen(true);
  };

  const confirmStartAttack = async () => {
    if (!pendingAttackType || !selectedNetwork) return;

    try {
        if (isBackendConnected) {
            // REAL ATTACK
            await api.startAttack(pendingAttackType, selectedNetwork, selectedClient || undefined, attackConfig);
            addToast(`تم إرسال أمر الهجوم للخادم بنجاح`, 'success');
            onSystemLog({
                id: Math.random().toString(),
                timestamp: new Date().toLocaleTimeString(),
                level: 'WARNING',
                module: 'AttackPanel',
                message: `Started ${pendingAttackType} on ${selectedNetwork}`
            });
            setConfigModalOpen(false);
        } else {
            addToast("خطأ: لا يوجد اتصال بالخادم لتنفيذ الهجوم", 'error');
        }
    } catch (e) {
        addToast("فشل في بدء الهجوم: " + e, 'error');
    }
  };

  const handleStopAttack = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation(); 
    
    if (isBackendConnected) {
        try {
            await api.stopAttack(id);
            addToast("تم إرسال أمر الإيقاف", 'info');
        } catch(err) {
            addToast("فشل إيقاف الهجوم", 'error');
        }
    }
  };

  const selectedAttackForModal = activeAttacks.find(a => a.id === viewingAttackId);
  const targetNetworkObj = networks.find(n => n.bssid === selectedNetwork);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full animate-fade-in">
      {/* Target Selection & Clients */}
      <Card className="flex flex-col h-full" noPadding>
        <div className="p-4 border-b border-slate-800 bg-slate-900/50">
           <h3 className="text-lg font-bold text-slate-200 flex items-center gap-2">
            <Radio className="text-cyan-500" size={20} /> تحديد الهدف
           </h3>
           {!isBackendConnected && <span className="text-[10px] text-rose-500 block mt-1 font-mono">غير متصل بالخادم</span>}
        </div>
        
        {/* Networks List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin max-h-[40vh] lg:max-h-[50%] border-b border-slate-800">
          <div className="px-2 py-1 text-xs text-slate-500 font-bold uppercase">نقاط الوصول (APs)</div>
          {networks.length === 0 && <div className="text-center text-slate-600 text-xs p-4">لا توجد شبكات مكتشفة</div>}
          {networks.map(net => (
            <div 
              key={net.bssid}
              onClick={() => { setSelectedNetwork(net.bssid); setSelectedClient(null); }}
              className={`p-3 rounded-md border cursor-pointer transition-all group relative overflow-hidden ${
                  selectedNetwork === net.bssid 
                  ? 'bg-cyan-950/30 border-cyan-500/50 shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]' 
                  : 'bg-slate-950/30 border-transparent hover:bg-slate-900 hover:border-slate-800'
              }`}
            >
              <div className="flex justify-between items-center mb-1">
                <span className={`font-bold truncate w-32 ${selectedNetwork === net.bssid ? 'text-cyan-400' : 'text-slate-300'}`}>{net.ssid}</span>
                {net.encryption === 'OPEN' ? <Badge variant="danger">OPEN</Badge> : <Badge variant="neutral">{net.encryption}</Badge>}
              </div>
              <div className="flex justify-between text-xs text-slate-500 font-mono">
                  <span>{net.bssid}</span>
                  <span className={net.signal > -60 ? 'text-emerald-500' : 'text-slate-500'}>{net.signal}dBm</span>
              </div>
            </div>
          ))}
        </div>

        {/* Clients List for Selected Network */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-thin bg-slate-950/50">
           <div className="px-2 py-1 text-xs text-slate-500 font-bold uppercase flex justify-between items-center">
               <span>العملاء المتصلين</span>
               {targetNetworkObj && <span className="text-cyan-500">{targetNetworkObj.clients.length}</span>}
           </div>
           
           {!selectedNetwork ? (
               <div className="text-center text-slate-600 text-xs py-4 italic">اختر شبكة لعرض العملاء</div>
           ) : targetNetworkObj?.clients.length === 0 ? (
               <div className="text-center text-slate-600 text-xs py-4 italic">لا يوجد عملاء</div>
           ) : (
               targetNetworkObj?.clients.map((client, idx) => (
                   <div 
                        key={idx}
                        onClick={() => setSelectedClient(selectedClient === client.mac ? null : client.mac)}
                        className={`p-2 rounded border cursor-pointer transition-all flex items-center justify-between ${
                            selectedClient === client.mac
                            ? 'bg-rose-950/30 border-rose-500/50'
                            : 'bg-slate-900/50 border-slate-800 hover:border-slate-600'
                        }`}
                   >
                       <div className="flex flex-col">
                           <span className={`text-xs font-mono font-bold ${selectedClient === client.mac ? 'text-rose-400' : 'text-slate-300'}`}>{client.mac}</span>
                           <span className="text-[10px] text-slate-500">{client.vendor}</span>
                       </div>
                       <div className="flex items-center gap-2">
                            {selectedClient === client.mac && <Target size={14} className="text-rose-500 animate-pulse" />}
                            <span className="text-xs font-mono text-slate-500">{client.signal}dBm</span>
                       </div>
                   </div>
               ))
           )}
        </div>
      </Card>

      {/* Attack Configuration */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <Card>
            <CardHeader title="وحدات الهجوم" icon={<Skull className="text-rose-500" />} />
            
            {!selectedNetwork ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-500 border-2 border-dashed border-slate-800 rounded-lg bg-slate-950/30">
                <AlertTriangle size={32} className="text-amber-500 opacity-80 mb-4" />
                <p className="font-medium">حدد شبكة مستهدفة لتجهيز الوحدات</p>
            </div>
            ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Deauth Attack */}
                <div className="bg-slate-950/50 p-4 rounded border border-slate-800 hover:border-rose-500/50 transition-colors group relative overflow-hidden">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-rose-950 rounded text-rose-500 border border-rose-900/50"><Zap size={20} /></div>
                        <div>
                            <h4 className="font-bold text-slate-200">هجوم الطوفان</h4>
                            <p className="text-xs text-slate-500 font-mono">Deauth Flood</p>
                        </div>
                    </div>
                    <Button variant="danger" className="w-full" onClick={() => openAttackConfig('DEAUTH')} icon={<Settings2 size={14} />}>
                        تكوين وإطلاق
                    </Button>
                </div>

                {/* Dragonslayer (WPA3) */}
                <div className={`bg-slate-950/50 p-4 rounded border transition-colors group relative overflow-hidden ${targetNetworkObj?.encryption === 'WPA3' ? 'border-indigo-900/30 hover:border-indigo-500/50' : 'border-slate-800 opacity-50 cursor-not-allowed'}`}>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="p-2 bg-indigo-950 rounded text-indigo-400 border border-indigo-900/50"><Flame size={20} /></div>
                         <div>
                            <h4 className="font-bold text-slate-200">Dragonslayer</h4>
                            <p className="text-xs text-slate-500 font-mono">WPA3 Side-Channel</p>
                        </div>
                    </div>
                    <Button 
                        variant="primary" 
                        className="w-full bg-indigo-600 hover:bg-indigo-500" 
                        onClick={() => openAttackConfig('WPA3_SAE')}
                        disabled={targetNetworkObj?.encryption !== 'WPA3'}
                        icon={<Settings2 size={14} />}
                    >
                        تكوين
                    </Button>
                </div>
                
                {/* Placeholder for standard attacks */}
                <div className="bg-slate-950/50 p-4 rounded border border-slate-800 hover:border-purple-500/50 transition-colors group">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 bg-purple-950 rounded text-purple-500 border border-purple-900/50"><Radio size={20} /></div>
                        <div>
                            <h4 className="font-bold text-slate-200">Evil Twin</h4>
                            <p className="text-xs text-slate-500 font-mono">Karma / Mana</p>
                        </div>
                    </div>
                    <Button variant="primary" className="w-full bg-purple-600 hover:bg-purple-500" onClick={() => openAttackConfig('EVIL_TWIN')} icon={<Play size={14} />}>نشر</Button>
                </div>
            </div>
            )}
        </Card>

        {/* Active Attacks Monitor */}
        <div className="flex-1 min-h-[200px]">
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isBackendConnected ? 'bg-emerald-500' : 'bg-red-500'} animate-pulse`}></span>
                العمليات النشطة
            </h4>
            
            {activeAttacks.length === 0 ? (
            <div className="h-32 border border-slate-800 border-dashed rounded-lg flex items-center justify-center text-slate-600 bg-slate-900/20">
                <span className="font-mono text-xs">لا توجد عمليات نشطة</span>
            </div>
            ) : (
            <div className="space-y-3">
                {activeAttacks.map(attack => (
                <div 
                    key={attack.id} 
                    onClick={() => setViewingAttackId(attack.id)}
                    className="bg-slate-900 border border-slate-800 p-4 rounded-lg flex items-center justify-between hover:border-slate-600 cursor-pointer group shadow-lg transition-all"
                >
                    <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-full ${attack.status === 'RUNNING' ? 'bg-rose-950 text-rose-500 animate-pulse' : 'bg-slate-800 text-slate-500'}`}>
                            {attack.type === 'WPA3_SAE' ? <Flame size={18} /> : <Activity size={18} />}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-sm font-bold text-slate-200">{attack.type}</span>
                                {attack.targetClient && <Badge variant="danger" className="text-[10px]">Client: {attack.targetClient.slice(0,8)}...</Badge>}
                            </div>
                            <p className="text-xs text-slate-500 font-mono mt-1">Target: {attack.targetBssid}</p>
                        </div>
                    </div>
                    {attack.status === 'RUNNING' && <Button size="sm" variant="outline" onClick={(e) => handleStopAttack(attack.id, e)} icon={<Square size={12} fill="currentColor" />}>إيقاف</Button>}
                </div>
                ))}
            </div>
            )}
        </div>
      </div>
      
       {/* Attack Console Modal */}
       {selectedAttackForModal && (
        <Modal
            isOpen={!!selectedAttackForModal}
            onClose={() => setViewingAttackId(null)}
            title={<div className="flex items-center gap-2 font-mono"><TerminalIcon className="text-purple-400" size={20} /> <span className="text-slate-200">Console: {selectedAttackForModal.type}</span></div>}
            size="lg"
        >
             <div dir="ltr" className="bg-black rounded-lg p-4 font-mono text-xs text-slate-300 h-80 overflow-y-auto border border-slate-800 relative">
                {selectedAttackForModal.logs.map((log, idx) => (
                    <div key={idx} className={`${log.includes('Key Found') || log.includes('Credentials') ? 'text-emerald-400 font-bold' : 'text-slate-400'} mb-1`}>{log}</div>
                ))}
                <div ref={consoleEndRef} />
            </div>
        </Modal>
       )}

       {/* Configuration Modal */}
       <Modal
           isOpen={configModalOpen}
           onClose={() => setConfigModalOpen(false)}
           title={
               <div className="flex items-center gap-2">
                   <Sliders className="text-cyan-400" />
                   إعدادات الهجوم: {pendingAttackType}
               </div>
           }
           size="md"
       >
           <div className="space-y-6">
               <div className="bg-slate-950 p-4 rounded border border-slate-800">
                   <div className="flex justify-between items-center mb-2">
                       <span className="text-sm font-bold text-slate-300">الهدف الحالي</span>
                       <Badge variant="neutral">{selectedNetwork}</Badge>
                   </div>
                   <div className="flex justify-between items-center">
                       <span className="text-sm font-bold text-slate-300">الضحية المحددة (Client)</span>
                       {selectedClient ? <Badge variant="danger">{selectedClient}</Badge> : <Badge variant="neutral">البث العام (Broadcast)</Badge>}
                   </div>
               </div>

               {pendingAttackType === 'DEAUTH' && (
                   <div className="space-y-4">
                       <div>
                           <label className="block text-sm text-slate-400 mb-1">عدد الحزم (0 = مستمر)</label>
                           <input type="number" className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200" defaultValue={0} onChange={(e) => setAttackConfig({...attackConfig, packets: parseInt(e.target.value)})} />
                       </div>
                       <div>
                           <label className="block text-sm text-slate-400 mb-1">Reason Code</label>
                           <select className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200" onChange={(e) => setAttackConfig({...attackConfig, reason: parseInt(e.target.value)})}>
                               <option value="7">7 (Class 3 frame received)</option>
                               <option value="1">1 (Unspecified failure)</option>
                               <option value="4">4 (Disassociated due to inactivity)</option>
                           </select>
                       </div>
                   </div>
               )}

               {pendingAttackType === 'WPA3_SAE' && (
                   <div className="space-y-4">
                       <div>
                           <label className="block text-sm text-slate-400 mb-1">طريقة التخفيض (Downgrade Method)</label>
                           <select className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-slate-200" onChange={(e) => setAttackConfig({...attackConfig, downgradeMethod: e.target.value})}>
                               <option value="Beacon Spoofing">Beacon Spoofing (Transition Mode)</option>
                               <option value="Probe Response Injection">Probe Response Injection</option>
                               <option value="Reason Code 1">Force Disconnect (Reason 1)</option>
                           </select>
                       </div>
                       <div className="flex items-center gap-2 p-3 bg-slate-900 rounded border border-slate-800">
                           <input type="checkbox" id="activeTarget" className="rounded bg-slate-800 border-slate-700 text-cyan-500" />
                           <label htmlFor="activeTarget" className="text-sm text-slate-300">استهداف نشط (يجبر العميل على إعادة الاتصال)</label>
                       </div>
                   </div>
               )}

               <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                   <Button variant="ghost" onClick={() => setConfigModalOpen(false)}>إلغاء</Button>
                   <Button variant="danger" onClick={confirmStartAttack} icon={<Play size={16} />}>بدء الهجوم</Button>
               </div>
           </div>
       </Modal>
    </div>
  );
};
