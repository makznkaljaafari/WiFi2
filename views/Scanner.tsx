
import React, { useState, useEffect } from 'react';
import { WifiNetwork } from '../types';
import { Wifi, Lock, Unlock, Smartphone, Radio, Filter, Pause, Play, ShieldAlert, Signal, Router } from 'lucide-react';
import { Modal } from '../components/Modal';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

interface ScannerProps {
  networks: WifiNetwork[];
}

export const Scanner: React.FC<ScannerProps> = ({ networks }) => {
  const [filter, setFilter] = useState('');
  const [selectedNetwork, setSelectedNetwork] = useState<WifiNetwork | null>(null);
  const [currentChannel, setCurrentChannel] = useState(1);
  const [isScanning, setIsScanning] = useState(true);

  // Simulate channel hopping
  useEffect(() => {
    if (!isScanning) return;
    const interval = setInterval(() => {
        setCurrentChannel(prev => prev >= 14 ? 1 : prev + 1);
    }, 250); 
    return () => clearInterval(interval);
  }, [isScanning]);

  const filteredNetworks = networks.filter(n => 
    n.ssid.toLowerCase().includes(filter.toLowerCase()) || 
    n.bssid.toLowerCase().includes(filter.toLowerCase())
  );

  const getSignalBar = (dbm: number) => {
    const quality = Math.min(100, Math.max(0, 2 * (dbm + 100)));
    let color = 'bg-rose-500';
    if (quality > 60) color = 'bg-emerald-500';
    else if (quality > 30) color = 'bg-yellow-500';

    return (
        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden flex" title={`${dbm} dBm`}>
            <div className={`h-full ${color} transition-all duration-500`} style={{ width: `${quality}%` }}></div>
        </div>
    );
  };

  return (
    <>
      <div className="flex flex-col h-full space-y-4 animate-fade-in">
        {/* Header & Controls */}
        <Card className="flex flex-col gap-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                <div>
                    <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
                        <Radio className="text-cyan-400" />
                        ماسح الطيف
                    </h2>
                    <p className="text-xs text-slate-500 font-mono mt-1">مراقبة نطاقات 2.4GHz / 5GHz (802.11 n/ac/ax)</p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Filter size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                        <input 
                            type="text" 
                            placeholder="تصفية SSID/BSSID..." 
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="w-full bg-slate-950 border border-slate-700 text-slate-200 pl-9 pr-3 py-2 rounded-md text-sm focus:outline-none focus:border-cyan-500 transition-all placeholder:text-slate-600"
                        />
                    </div>
                    <Button 
                        variant={isScanning ? 'outline' : 'primary'} 
                        size="sm"
                        onClick={() => setIsScanning(!isScanning)}
                        icon={isScanning ? <Pause size={14} /> : <Play size={14} />}
                    >
                        {isScanning ? 'إيقاف مؤقت' : 'استئناف'}
                    </Button>
                </div>
            </div>
            
            {/* Visual Channel Hopper */}
            <div className="bg-slate-950/50 p-3 rounded border border-slate-800/50 flex items-center gap-4">
                 <div className="flex items-center gap-2 text-xs text-slate-500 font-mono shrink-0">
                    <Signal size={14} className={isScanning ? "animate-pulse text-cyan-500" : "text-slate-600"} />
                    {isScanning ? 'قفز' : 'متوقف'}
                 </div>
                 <div className="flex-1 flex gap-1 h-8 items-end pb-1">
                    {Array.from({length: 14}).map((_, i) => {
                        const isCurrent = currentChannel === i + 1;
                        return (
                            <div 
                                key={i} 
                                className={`flex-1 rounded-sm transition-all duration-200 ease-out relative group ${
                                    isCurrent && isScanning
                                        ? 'bg-cyan-500 h-6 shadow-[0_0_10px_rgba(6,182,212,0.6)]' 
                                        : 'bg-slate-800 h-2 hover:bg-slate-700 hover:h-4'
                                }`}
                            >
                                <span className={`absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity ${isCurrent ? 'opacity-100' : ''}`}>
                                    {i+1}
                                </span>
                            </div>
                        );
                    })}
                 </div>
                 <div className="text-lg font-mono font-bold text-slate-700 w-12 text-right">
                    {String(currentChannel).padStart(2, '0')}
                 </div>
            </div>
        </Card>

        {/* Networks Data Grid */}
        <div className="flex-1 overflow-hidden bg-slate-900 border border-slate-800 rounded-lg flex flex-col shadow-inner">
          {/* Table Header */}
          <div className="grid grid-cols-12 gap-4 p-3 border-b border-slate-800 bg-slate-950/80 backdrop-blur text-slate-500 text-xs font-bold uppercase tracking-wider sticky top-0 z-10">
            <div className="col-span-1 text-center">الطاقة</div>
            <div className="col-span-4">ESSID / المصنع</div>
            <div className="col-span-3">BSSID</div>
            <div className="col-span-1 text-center">القناة/النوع</div>
            <div className="col-span-2 text-center">الأمان</div>
            <div className="col-span-1 text-center">العملاء</div>
          </div>

          {/* Table Body */}
          <div className="overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-slate-700 p-1 space-y-1">
            {filteredNetworks.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-600">
                <div className="relative">
                    <Wifi size={64} className="opacity-20 animate-pulse" />
                    <div className="absolute inset-0 flex items-center justify-center">
                        <ShieldAlert size={24} className="text-slate-700" />
                    </div>
                </div>
                <p className="mt-4 font-mono text-sm">لم يتم اكتشاف شبكات في النطاق.</p>
              </div>
            ) : (
              filteredNetworks.map((net, idx) => (
                <div 
                  key={net.bssid} 
                  onClick={() => setSelectedNetwork(net)}
                  style={{ animationDelay: `${idx * 50}ms` }}
                  className="grid grid-cols-12 gap-4 p-3 rounded border border-transparent hover:border-slate-700 hover:bg-slate-800/60 transition-all items-center text-sm group cursor-pointer animate-fade-in"
                >
                  <div className="col-span-1 flex justify-center">
                    {getSignalBar(net.signal)}
                  </div>
                  <div className="col-span-4 min-w-0">
                    <div className="font-semibold text-slate-200 truncate group-hover:text-cyan-400 transition-colors">
                        {net.ssid}
                    </div>
                    <div className="text-xs text-slate-500 truncate font-mono mt-0.5 opacity-60 group-hover:opacity-100 flex items-center gap-1">
                        <Router size={10} />
                        {net.manufacturer || 'Unknown Vendor'}
                    </div>
                  </div>
                  <div className="col-span-3 font-mono text-slate-400 text-xs tracking-tight">
                    {net.bssid}
                  </div>
                  <div className="col-span-1 text-center font-mono text-slate-400">
                    <div className="font-bold text-white">{net.channel}</div>
                    <div className="text-[9px] text-slate-600">{net.radioType.replace('802.', '')}</div>
                  </div>
                  <div className="col-span-2 flex justify-center">
                    {net.encryption === 'OPEN' ? (
                        <Badge variant="danger" pulsing>OPEN</Badge>
                    ) : net.encryption === 'WEP' ? (
                        <Badge variant="warning">WEP</Badge>
                    ) : net.encryption === 'WPA3' ? (
                        <Badge variant="info" className="bg-indigo-950/40 text-indigo-400 border-indigo-900/50">WPA3</Badge>
                    ) : (
                        <Badge variant="success" className="bg-slate-800/50 text-slate-400 border-slate-700">{net.encryption}</Badge>
                    )}
                  </div>
                  <div className="col-span-1 flex justify-center text-slate-400 gap-1 items-center">
                     <span className={`text-xs font-mono px-2 py-0.5 rounded ${net.clients.length > 0 ? 'bg-cyan-950 text-cyan-400' : 'text-slate-600'}`}>
                        {net.clients.length}
                     </span>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="p-2 border-t border-slate-800 bg-slate-950 text-xs text-slate-600 flex justify-between font-mono">
            <span>الإجمالي: {filteredNetworks.length}</span>
            <span>الواجهة: wlan1mon [نشط]</span>
          </div>
        </div>
      </div>

      {/* Network Detail Modal */}
      <Modal
        isOpen={!!selectedNetwork}
        onClose={() => setSelectedNetwork(null)}
        title={
          <div className="flex items-center gap-2">
            <Radio className="text-cyan-400" />
            <span className="font-mono tracking-tight">TARGET_RECON_V2 (ADVANCED)</span>
          </div>
        }
        size="lg"
      >
        {selectedNetwork && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Main Info */}
              <div className="flex-1 space-y-4">
                <div className="bg-slate-950/50 p-4 rounded border border-slate-800 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110"></div>
                  <label className="text-xs text-cyan-500 uppercase font-bold tracking-wider">ESSID الهدف</label>
                  <div className="text-3xl font-bold text-white mt-1">{selectedNetwork.ssid}</div>
                  <div className="text-sm text-slate-500 font-mono mt-1">{selectedNetwork.bssid}</div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-950 p-3 rounded border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">القناة / الراديو</label>
                    <div className="text-sm text-slate-300 font-mono">CH {selectedNetwork.channel} ({selectedNetwork.radioType})</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">التردد</label>
                    <div className="text-sm text-slate-300 font-mono">2.4 GHz</div>
                  </div>
                  <div className="bg-slate-950 p-3 rounded border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">التشفير</label>
                    <div className="text-sm text-slate-300 font-mono">{selectedNetwork.encryption}</div>
                  </div>
                   <div className="bg-slate-950 p-3 rounded border border-slate-800">
                    <label className="text-[10px] text-slate-500 uppercase font-bold">المصنع</label>
                    <div className="text-sm text-slate-300 truncate">{selectedNetwork.manufacturer}</div>
                  </div>
                </div>
              </div>

              {/* Signal & Activity */}
              <div className="w-full md:w-1/3 bg-slate-950 rounded border border-slate-800 p-6 flex flex-col items-center justify-center relative">
                 <div className="relative w-32 h-32 flex items-center justify-center">
                     {/* Circular Glow */}
                     <div className={`absolute inset-0 rounded-full blur-xl opacity-20 ${selectedNetwork.signal > -60 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                    <Wifi size={64} className={selectedNetwork.signal > -60 ? 'text-emerald-400' : 'text-rose-400'} />
                    <div className="absolute -bottom-2 font-mono font-bold text-slate-200 bg-slate-900 px-2 rounded border border-slate-800">
                        {selectedNetwork.signal} dBm
                    </div>
                 </div>
                 <div className="mt-6 w-full text-center">
                    <div className={`text-lg font-bold mb-1 ${
                        selectedNetwork.signalLevel === 'ممتاز' ? 'text-emerald-400' :
                        selectedNetwork.signalLevel === 'جيد' ? 'text-emerald-200' :
                        selectedNetwork.signalLevel === 'متوسط' ? 'text-yellow-400' : 'text-rose-400'
                    }`}>
                        {selectedNetwork.signalLevel}
                    </div>
                    <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                      <div 
                        className={`h-full ${selectedNetwork.quality > 50 ? 'bg-emerald-500' : 'bg-rose-500'} transition-all`} 
                        style={{ width: `${selectedNetwork.quality}%` }} 
                      />
                    </div>
                    <span className="text-xs text-slate-500 mt-1 block font-mono">{selectedNetwork.quality}% Quality</span>
                 </div>
              </div>
            </div>

            {/* Connected Clients (Now using persistent data) */}
            <div className="animate-slide-up delay-100">
               <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                 <Smartphone size={16} /> المحطات المتصلة
               </h3>
               <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950">
                 <table className="w-full text-sm text-left">
                   <thead className="bg-slate-900 text-slate-500 text-xs uppercase font-mono">
                     <tr>
                       <th className="px-4 py-2 font-medium">عنوان MAC</th>
                       <th className="px-4 py-2 font-medium">المصنع</th>
                       <th className="px-4 py-2 text-right font-medium">الإشارة</th>
                       <th className="px-4 py-2 text-right font-medium">الحزم</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-800">
                      {selectedNetwork.clients.map((client, idx) => (
                        <tr key={idx} className="hover:bg-slate-900/50">
                          <td className="px-4 py-2 font-mono text-slate-300 flex items-center gap-2">
                             {client.mac}
                             {client.isRandomized && <span className="text-[10px] px-1 bg-rose-950 text-rose-500 rounded border border-rose-900/50" title="Randomized MAC">RND</span>}
                          </td>
                          <td className="px-4 py-2 text-slate-500 text-xs">{client.vendor}</td>
                          <td className={`px-4 py-2 text-right font-mono ${client.signal > -60 ? 'text-emerald-500' : 'text-yellow-500'}`}>{client.signal} dBm</td>
                          <td className="px-4 py-2 text-right font-mono text-slate-400">{client.packets}</td>
                        </tr>
                      ))}
                   </tbody>
                 </table>
                 {selectedNetwork.clients.length === 0 && (
                   <div className="p-6 text-center text-slate-600 text-sm italic">لا يوجد عملاء مرتبطين بهذه النقطة.</div>
                 )}
               </div>
            </div>
            
            <div className="flex justify-end pt-4 border-t border-slate-800 gap-3">
               <Button variant="ghost" onClick={() => setSelectedNetwork(null)}>إلغاء</Button>
               <Button 
                  variant="danger" 
                  icon={<ShieldAlert size={16} />}
                  onClick={() => setSelectedNetwork(null)} 
               >
                  تعيين كهدف
               </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
