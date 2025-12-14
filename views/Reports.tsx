
import React, { useState } from 'react';
import { FileText, Download, Plus, FileJson, FileSpreadsheet, ShieldCheck, Calendar, Check, Loader2, BarChart3, File, Flame } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/Modal';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

interface Report {
  id: string;
  title: string;
  type: 'PDF' | 'CSV' | 'JSON';
  date: string;
  size: string;
  status: 'READY' | 'GENERATING';
  items: number;
  tags?: string[];
}

export const Reports: React.FC = () => {
  const { addToast } = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reports, setReports] = useState<Report[]>([]); // Empty default

  const [newReportConfig, setNewReportConfig] = useState({
      title: `Audit_Report_${new Date().toISOString().split('T')[0]}`,
      format: 'PDF',
      includeNetworks: true,
      includeHandshakes: true,
      includeLogs: false,
      includeDragonslayer: false
  });

  const handleGenerate = () => {
      // Real API logic would go here
      setIsModalOpen(false);
      addToast("جاري إرسال طلب التقرير للخادم...", 'info');
  };

  const getIcon = (type: string) => {
      switch(type) {
          case 'PDF': return <FileText className="text-rose-500" size={24} />;
          case 'CSV': return <FileSpreadsheet className="text-emerald-500" size={24} />;
          case 'JSON': return <FileJson className="text-yellow-500" size={24} />;
          default: return <File className="text-slate-500" size={24} />;
      }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Card className="flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
            <h2 className="text-xl font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="text-emerald-400" />
            التقارير الأمنية
            </h2>
            <p className="text-xs text-slate-500 font-mono mt-1">تصدير سجلات التدقيق ونتائج اختبار Dragonslayer</p>
        </div>
        <Button 
            variant="secondary"
            onClick={() => setIsModalOpen(true)}
            icon={<Plus size={16} />}
        >
            إنشاء تقرير جديد
        </Button>
      </Card>

      <div className="grid grid-cols-1 gap-4">
          {reports.map((report, idx) => (
              <div 
                key={report.id} 
                style={{ animationDelay: `${idx * 100}ms` }}
                className="bg-slate-900 border border-slate-800 p-5 rounded-lg flex items-center justify-between hover:border-slate-600 transition-all group animate-fade-in"
              >
                  <div className="flex items-center gap-5">
                      <div className={`h-14 w-14 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-center shrink-0 ${report.status === 'GENERATING' ? 'animate-pulse' : ''}`}>
                          {report.status === 'GENERATING' ? <Loader2 className="animate-spin text-slate-500" /> : getIcon(report.type)}
                      </div>
                      <div>
                          <div className="flex items-center gap-2">
                             <h3 className="font-bold text-slate-200 text-lg group-hover:text-emerald-400 transition-colors">{report.title}.{report.type.toLowerCase()}</h3>
                             {report.tags?.includes('WPA3-Audit') && (
                                 <Badge variant="info" className="bg-indigo-950/50 text-indigo-400 border-indigo-500/30">Dragonslayer</Badge>
                             )}
                          </div>
                          <div className="flex items-center gap-4 text-xs text-slate-500 mt-1 font-mono">
                              <span className="flex items-center gap-1"><Calendar size={12} /> {report.date}</span>
                              <span className="h-3 w-px bg-slate-700"></span>
                              <span>الحجم: {report.size}</span>
                              <span className="h-3 w-px bg-slate-700"></span>
                              <span>العناصر: {report.items}</span>
                          </div>
                      </div>
                  </div>
                  <div>
                      {report.status === 'READY' ? (
                          <Button 
                            variant="outline"
                            size="sm"
                            onClick={() => addToast(`جاري تحميل ${report.title}...`, 'success')}
                            icon={<Download size={16} />}
                          >
                              تحميل
                          </Button>
                      ) : (
                          <Badge variant="info" pulsing>جاري المعالجة</Badge>
                      )}
                  </div>
              </div>
          ))}
          {reports.length === 0 && (
            <div className="text-center py-12 text-slate-500 border border-slate-800 border-dashed rounded-lg">
                <FileText size={48} className="mx-auto mb-4 opacity-20" />
                <p>لم يتم إنشاء تقارير بعد.</p>
            </div>
          )}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
            <div className="flex items-center gap-2">
                <BarChart3 className="text-emerald-400" />
                إنشاء تقرير أمني
            </div>
        }
        size="md"
      >
          <div className="space-y-6">
              <div>
                  <label className="block text-sm font-medium text-slate-400 mb-2">عنوان التقرير</label>
                  <input 
                    type="text" 
                    value={newReportConfig.title}
                    onChange={(e) => setNewReportConfig({...newReportConfig, title: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-700 text-slate-200 rounded-md p-2.5 text-sm focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all placeholder:text-slate-700"
                    placeholder="أدخل اسم التقرير..."
                  />
              </div>

              <div>
                  <label className="block text-sm font-medium text-slate-400 mb-3">صيغة التصدير</label>
                  <div className="grid grid-cols-3 gap-3">
                      {['PDF', 'CSV', 'JSON'].map(fmt => (
                          <button
                            key={fmt}
                            onClick={() => setNewReportConfig({...newReportConfig, format: fmt})}
                            className={`p-3 rounded-lg border text-sm font-bold transition-all flex flex-col items-center gap-2 ${
                                newReportConfig.format === fmt 
                                ? 'bg-emerald-950/40 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500/50' 
                                : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-600 hover:text-slate-300'
                            }`}
                          >
                              {getIcon(fmt)}
                              {fmt}
                          </button>
                      ))}
                  </div>
              </div>

              <div>
                   <label className="block text-sm font-medium text-slate-400 mb-3">تضمين البيانات</label>
                   <div className="space-y-2.5">
                       {[
                           { id: 'includeNetworks', label: 'الشبكات الممسوحة', checked: newReportConfig.includeNetworks, icon: null },
                           { id: 'includeHandshakes', label: 'كلمات المرور المكسورة', checked: newReportConfig.includeHandshakes, icon: null },
                           { id: 'includeLogs', label: 'سجلات النظام', checked: newReportConfig.includeLogs, icon: null },
                           { id: 'includeDragonslayer', label: 'تدقيق Dragonslayer (WPA3)', checked: newReportConfig.includeDragonslayer, icon: <Flame size={14} className="text-indigo-500" /> }
                       ].map((item) => (
                           <div 
                                key={item.id}
                                onClick={() => setNewReportConfig({...newReportConfig, [item.id]: !item.checked})}
                                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                                    item.checked 
                                    ? 'bg-emerald-950/20 border-emerald-500/30' 
                                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                                }`}
                           >
                               <div className={`w-5 h-5 rounded border flex items-center justify-center transition-all ${
                                   item.checked ? 'bg-emerald-500 border-emerald-500' : 'border-slate-600 bg-slate-900'
                               }`}>
                                   {item.checked && <Check size={12} className="text-white" />}
                               </div>
                               <div className="flex items-center gap-2">
                                   <span className={`text-sm ${item.checked ? 'text-emerald-100' : 'text-slate-400'}`}>{item.label}</span>
                                   {item.icon}
                               </div>
                           </div>
                       ))}
                   </div>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-800">
                  <Button variant="ghost" onClick={() => setIsModalOpen(false)}>إلغاء</Button>
                  <Button 
                    variant="primary"
                    onClick={handleGenerate}
                    className="bg-emerald-600 hover:bg-emerald-500 shadow-emerald-900/20"
                    icon={<FileText size={16} />}
                  >
                      إنشاء التقرير
                  </Button>
              </div>
          </div>
      </Modal>
    </div>
  );
};
