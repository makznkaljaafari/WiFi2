
import React, { useState, useEffect } from 'react';
import { Wifi, Activity, ShieldAlert, Cpu, Database, RefreshCw, ArrowUp, ArrowDown, Zap, PieChart as PieChartIcon, Flame } from 'lucide-react';
import { InterfaceStatus, WifiNetwork } from '../types';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { useToast } from '../context/ToastContext';
import { Card, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';

interface DashboardProps {
  networks: WifiNetwork[];
  interfaces: InterfaceStatus[];
}

export const Dashboard: React.FC<DashboardProps> = ({ networks, interfaces }) => {
  const { addToast } = useToast();
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [trafficData, setTrafficData] = useState<{time: string, rx: number, tx: number}[]>([]);

  // Initialize with empty/zero data. In a real scenario, fetch from API.
  useEffect(() => {
    const initialData = Array.from({ length: 20 }).map((_, i) => ({
        time: new Date(Date.now() - (20 - i) * 1000).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute:'2-digit', second:'2-digit' }),
        rx: 0,
        tx: 0
    }));
    setTrafficData(initialData);
    
    // Here we would strictly listen to a websocket or API for real stats.
    // Removed the Math.random interval.
  }, []);

  const handleRefreshInterfaces = () => {
      setIsRefreshing(true);
      addToast('جاري طلب تحديث الواجهات من الخادم...', 'info');
      // In a real app, this would trigger an API call
      setTimeout(() => {
          setIsRefreshing(false);
      }, 1000);
  };

  const currentRx = trafficData[trafficData.length - 1]?.rx || 0;
  const currentTx = trafficData[trafficData.length - 1]?.tx || 0;

  // Prepare data for Security Distribution Pie Chart
  const securityData = React.useMemo(() => {
    if (networks.length === 0) return [{ name: 'No Data', value: 1 }];
    const distribution: Record<string, number> = {};
    networks.forEach(n => {
        distribution[n.encryption] = (distribution[n.encryption] || 0) + 1;
    });
    return Object.keys(distribution).map(key => ({ name: key, value: distribution[key] }));
  }, [networks]);

  const COLORS = {
      'OPEN': '#f43f5e',
      'WEP': '#f59e0b',
      'WPA': '#eab308',
      'WPA2': '#10b981',
      'WPA3': '#6366f1',
      'No Data': '#1e293b'
  };

  const StatCard = ({ icon: Icon, color, label, value, subLabel, subLabelColor, border }: any) => (
    <Card className={`relative overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-lg ${border ? border : ''}`}>
        <div className={`absolute top-0 right-0 p-3 opacity-5 group-hover:opacity-10 transition-opacity`}>
            <Icon size={64} className={color} />
        </div>
        <div className="relative z-10">
            <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">{label}</p>
            <p className="text-3xl font-bold text-slate-100 mt-2 font-mono">{value}</p>
            <p className={`text-xs mt-3 flex items-center gap-1.5 font-medium ${subLabelColor}`}>
                {subLabel}
            </p>
        </div>
    </Card>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
            icon={Wifi} color="text-cyan-400" label="الشبكات المرئية" value={networks.length}
            subLabel={<><Activity size={12} className={networks.length > 0 ? "animate-pulse" : ""} /> {networks.length > 0 ? 'المسح نشط' : 'لا يوجد بيانات'}</>} 
            subLabelColor="text-cyan-400"
            border="hover:border-cyan-500/30"
        />
        <StatCard 
            icon={Flame} color="text-indigo-500" label="أهداف Dragonslayer" 
            value={networks.filter(n => n.encryption === 'WPA3').length}
            subLabel={<><ShieldAlert size={12} /> أهداف WPA3</>}
            subLabelColor="text-indigo-400"
            border="hover:border-indigo-500/30"
        />
        <StatCard 
            icon={Cpu} color="text-emerald-400" label="وضع الواجهة" 
            value={interfaces.find(i => i.mode === 'MONITOR') ? 'MONITOR' : (interfaces.length > 0 ? 'MANAGED' : 'N/A')}
            subLabel={<><RefreshCw size={12} /> {interfaces.length} واجهات متصلة</>} 
            subLabelColor="text-emerald-400"
            border="hover:border-emerald-500/30"
        />
        <StatCard 
            icon={Database} color="text-purple-400" label="المصافحات" value="-"
            subLabel={<><Database size={12} /> مخزنة في القاعدة</>} 
            subLabelColor="text-purple-400"
            border="hover:border-purple-500/30"
        />
      </div>

      {/* Main Visuals Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Live Traffic Monitor */}
        <div className="lg:col-span-2">
            <Card className="h-full flex flex-col">
                <CardHeader 
                    title="حركة الشبكة الحية" 
                    icon={<Activity size={20} className="text-cyan-400" />}
                    action={
                        <div className="flex gap-4 text-xs font-mono bg-slate-950 px-3 py-1.5 rounded-md border border-slate-800">
                            <span className="flex items-center gap-1.5 text-emerald-400"><ArrowDown size={14} /> استقبال: {currentRx} KB/s</span>
                            <span className="w-px h-4 bg-slate-800"></span>
                            <span className="flex items-center gap-1.5 text-purple-400"><ArrowUp size={14} /> إرسال: {currentTx} KB/s</span>
                        </div>
                    }
                />
                <div className="h-64 w-full flex-1">
                    <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trafficData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
                        <defs>
                        <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/>
                        </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="time" stroke="#475569" tick={{fontSize: 10, fontFamily: 'monospace'}} tickMargin={10} minTickGap={30} />
                        <YAxis stroke="#475569" tick={{fontSize: 10, fontFamily: 'monospace'}} />
                        <Tooltip 
                            contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', color: '#f1f5f9', borderRadius: '4px', fontSize: '12px' }} 
                            itemStyle={{ fontSize: 12, fontFamily: 'monospace' }} 
                        />
                        <Area type="monotone" dataKey="rx" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorRx)" name="RX (Download)" isAnimationActive={false} />
                        <Area type="monotone" dataKey="tx" stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorTx)" name="TX (Upload)" isAnimationActive={false} />
                    </AreaChart>
                    </ResponsiveContainer>
                </div>
            </Card>
        </div>

        {/* Security Distribution & Interface */}
        <div className="space-y-6">
            <Card className="flex flex-col h-1/2">
                <CardHeader title="تحليل البروتوكولات" icon={<PieChartIcon size={20} className="text-emerald-400" />} />
                <div className="h-48 w-full flex-1 relative">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={securityData}
                                cx="50%"
                                cy="50%"
                                innerRadius={40}
                                outerRadius={60}
                                paddingAngle={5}
                                dataKey="value"
                            >
                                {securityData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS] || '#94a3b8'} stroke="rgba(0,0,0,0)" />
                                ))}
                            </Pie>
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#020617', borderColor: '#334155', color: '#f1f5f9', borderRadius: '4px', fontSize: '12px' }} 
                                itemStyle={{ fontSize: 12, fontFamily: 'monospace' }}
                            />
                            <Legend 
                                iconSize={8}
                                iconType="circle"
                                layout="vertical" 
                                verticalAlign="middle" 
                                align="right"
                                wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', color: '#94a3b8' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                         <div className="text-center opacity-50">
                             <span className="text-xs font-mono block text-slate-500">الأهداف</span>
                             <span className="text-lg font-bold text-slate-300">{networks.length}</span>
                         </div>
                    </div>
                </div>
            </Card>

            <Card className="flex flex-col h-1/2">
                <CardHeader title="حالة الواجهة" icon={<Cpu size={20} className="text-cyan-400" />} />
                <div className="flex-1 px-4">
                     {interfaces.length === 0 && <div className="text-slate-500 text-xs text-center py-4">لا توجد واجهات مكتشفة</div>}
                     {interfaces.filter(i => i.mode === 'MONITOR').map(iface => (
                        <div key={iface.name} className="flex items-center gap-3">
                            <div className="relative">
                                <span className="absolute -inset-1 rounded-full bg-emerald-500/20 animate-ping"></span>
                                <Wifi size={32} className="text-emerald-400 relative" />
                            </div>
                            <div>
                                <h4 className="font-bold text-slate-200">{iface.name}</h4>
                                <div className="flex gap-2 text-xs text-slate-500 font-mono mt-0.5">
                                    <span>{iface.mac}</span>
                                    <span className="text-emerald-500">• {iface.txPower}dBm</span>
                                </div>
                            </div>
                        </div>
                     ))}
                     <div className="mt-4 pt-4 border-t border-slate-800">
                        <Button 
                            variant="outline" 
                            size="sm"
                            onClick={handleRefreshInterfaces}
                            isLoading={isRefreshing}
                            className="w-full text-xs"
                            icon={<RefreshCw size={12} />}
                        >
                            إعادة تحميل التعريفات
                        </Button>
                     </div>
                </div>
            </Card>
        </div>
      </div>
    </div>
  );
};
