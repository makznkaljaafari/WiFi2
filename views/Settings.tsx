
import React, { useState } from 'react';
import { Settings as SettingsIcon, Save, Cpu, HardDrive, Wifi, FileCode, RotateCcw, Upload, Trash2, FileText, Flame, Server } from 'lucide-react';
import { SystemConfig } from '../types';
import { useToast } from '../context/ToastContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { api } from '../services/api';

export const Settings: React.FC = () => {
  const { addToast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [config, setConfig] = useState<SystemConfig>({
    apiUrl: localStorage.getItem('api_url') || 'http://localhost:5000/api',
    interface: 'wlan1mon',
    randomizeMac: true,
    aggressiveScan: false,
    wordlistPath: '/usr/share/wordlists/rockyou.txt',
    logLevel: 'INFO'
  });

  const [dragonConfig, setDragonConfig] = useState({
      downgrade: true,
      sideChannel: true,
      timingAnalysis: false,
      cacheAttack: true
  });

  // Empty initial wordlists
  const [wordlists, setWordlists] = useState<any[]>([]);

  const handleSave = async () => {
      setIsSaving(true);
      localStorage.setItem('api_url', config.apiUrl);
      
      try {
        await api.updateConfig(config);
        addToast("تم حفظ الإعدادات في الخادم بنجاح", 'success');
      } catch (e) {
        addToast("فشل الاتصال بالخادم. لم يتم الحفظ.", 'error');
      }
      
      setIsSaving(false);
  };

  const handleDeleteWordlist = (name: string) => {
      // In a real app, delete via API
      addToast(`حذف ${name} يتطلب اتصال الخادم`, 'info');
  };

  const handleUpload = () => {
      addToast("وظيفة الرفع تتطلب اتصال الخادم", 'info');
  };

  const Toggle = ({ active, onClick }: { active: boolean, onClick: () => void }) => (
      <button 
        onClick={onClick}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:ring-offset-2 focus:ring-offset-slate-900 ${active ? 'bg-cyan-600' : 'bg-slate-700'}`}
      >
          <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${active ? '-translate-x-6' : '-translate-x-1'}`} />
      </button>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-6 animate-fade-in">
       <Card className="flex justify-between items-center sticky top-0 z-10 bg-slate-900/80 backdrop-blur border-slate-800">
        <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <SettingsIcon className="text-cyan-400" />
            إعدادات النظام
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-1">المعلمات العامة والتحكم بالعتاد</p>
        </div>
        <Button 
            onClick={handleSave}
            isLoading={isSaving}
            icon={<Save size={16} />}
        >
            حفظ التغييرات
        </Button>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Connection Configuration */}
        <Card className="md:col-span-2">
            <CardHeader title="اتصال الخادم (Backend)" icon={<Server className="text-blue-400" size={20} />} />
            <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">رابط API الخادم</label>
                <div className="flex gap-2">
                    <input 
                        type="text" 
                        value={config.apiUrl}
                        onChange={(e) => setConfig({...config, apiUrl: e.target.value})}
                        className="flex-1 bg-slate-950 border border-slate-700 text-slate-200 rounded-md p-2.5 text-sm focus:border-blue-500 focus:outline-none font-mono"
                        placeholder="http://localhost:5000/api"
                    />
                    <Button variant="outline" onClick={() => window.location.reload()}>إعادة الاتصال</Button>
                </div>
            </div>
        </Card>

        {/* Network Configuration */}
        <Card>
            <CardHeader title="واجهات الشبكة" icon={<Wifi className="text-emerald-400" size={20} />} />
            
            <div className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">واجهة المراقبة</label>
                    <div className="relative">
                        <select 
                            value={config.interface}
                            onChange={(e) => setConfig({...config, interface: e.target.value})}
                            className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-md p-2.5 text-sm focus:border-emerald-500 focus:outline-none appearance-none"
                        >
                            <option value="wlan0">wlan0 (Managed Mode)</option>
                            <option value="wlan1mon">wlan1mon (Monitor Mode)</option>
                            <option value="eth0">eth0 (Ethernet)</option>
                        </select>
                        <div className="absolute left-3 top-3 pointer-events-none text-slate-500">
                            <Wifi size={14} />
                        </div>
                    </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                        <span className="block text-slate-200 text-sm font-bold">عشوائية MAC</span>
                        <span className="block text-slate-500 text-xs mt-1">تزييف عنوان MAC قبل الحقن</span>
                    </div>
                    <Toggle 
                        active={config.randomizeMac} 
                        onClick={() => setConfig({...config, randomizeMac: !config.randomizeMac})} 
                    />
                </div>
            </div>
        </Card>

        {/* Attack Settings */}
        <Card>
            <CardHeader title="معلمات الهجوم" icon={<Cpu className="text-rose-400" size={20} />} />
            
            <div className="space-y-6">
                 <div>
                    <label className="block text-sm font-medium text-slate-400 mb-2">قائمة الكلمات النشطة</label>
                    <select 
                        value={config.wordlistPath.split('/').pop()}
                        onChange={(e) => setConfig({...config, wordlistPath: `/usr/share/wordlists/${e.target.value}`})}
                        className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-md p-2.5 text-sm focus:border-rose-500 focus:outline-none"
                    >
                        {wordlists.length === 0 && <option value="">لا توجد قوائم كلمات</option>}
                        {wordlists.map(w => <option key={w.name} value={w.name}>{w.name}</option>)}
                    </select>
                </div>

                <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                        <span className="block text-slate-200 text-sm font-bold">مسح عدواني</span>
                        <span className="block text-slate-500 text-xs mt-1">قفز قنوات أسرع (أقل دقة)</span>
                    </div>
                    <Toggle 
                        active={config.aggressiveScan} 
                        onClick={() => setConfig({...config, aggressiveScan: !config.aggressiveScan})} 
                    />
                </div>
            </div>
        </Card>

        {/* Dragonslayer Engine Configuration */}
        <Card className="md:col-span-2">
            <CardHeader title="محرك Dragonslayer (WPA3)" icon={<Flame className="text-indigo-400" size={20} />} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                        <span className="block text-slate-200 text-sm font-bold">هجوم التخفيض القسري</span>
                        <span className="block text-slate-500 text-xs mt-1">إجبار العملاء على استخدام WPA2 (Downgrade)</span>
                    </div>
                    <Toggle 
                        active={dragonConfig.downgrade} 
                        onClick={() => setDragonConfig({...dragonConfig, downgrade: !dragonConfig.downgrade})} 
                    />
                </div>
                <div className="flex items-center justify-between p-4 bg-slate-950 rounded-lg border border-slate-800">
                    <div>
                        <span className="block text-slate-200 text-sm font-bold">تحليل القناة الجانبية</span>
                        <span className="block text-slate-500 text-xs mt-1">تفعيل قياس توقيت استجابة SAE</span>
                    </div>
                    <Toggle 
                        active={dragonConfig.sideChannel} 
                        onClick={() => setDragonConfig({...dragonConfig, sideChannel: !dragonConfig.sideChannel})} 
                    />
                </div>
            </div>
        </Card>

        {/* Wordlist Manager */}
        <Card className="md:col-span-2">
            <CardHeader 
                title="التخزين والقواميس" 
                icon={<FileCode className="text-yellow-400" size={20} />} 
                action={
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleUpload}
                        icon={<Upload size={14} />}
                    >
                        رفع
                    </Button>
                }
            />
            
            <div className="grid grid-cols-1 gap-2">
                {wordlists.length === 0 && <div className="text-center text-slate-500 py-4">لا توجد قواميس محملة</div>}
                {wordlists.map((list) => (
                    <div key={list.name} className="flex items-center justify-between p-3 bg-slate-950 border border-slate-800 rounded-lg hover:border-slate-600 transition-colors group">
                        <div className="flex items-center gap-4">
                            <div className="p-2 bg-slate-900 rounded text-slate-500 group-hover:text-yellow-400 transition-colors">
                                <FileText size={20} />
                            </div>
                            <div>
                                <p className="text-slate-200 font-mono text-sm font-medium">{list.name}</p>
                                <p className="text-xs text-slate-500">{list.count} أسطر</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <Badge variant="neutral" className="font-mono">{list.size}</Badge>
                            <button 
                                onClick={() => handleDeleteWordlist(list.name)}
                                className="p-2 text-slate-600 hover:text-rose-400 hover:bg-rose-950/30 rounded transition-colors"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </Card>
      </div>
    </div>
  );
};
