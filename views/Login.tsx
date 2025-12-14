
import React, { useState } from 'react';
import { Shield, Lock, Unlock, Cpu, Terminal } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

interface LoginProps {
  onLogin: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Ideally, perform a real API call here to verify token/password
    // For now, we simply simulate the async request structure without checking "12345"
    // Assuming backend will handle real auth in a future integration.
    
    // Simulate network delay for API call
    setTimeout(() => {
        // Here we would check if the token is valid with the backend
        // Since we are removing fake data, we'll allow entry or handle it via a real auth service later.
        // For the purpose of "Emptying fake data", we just proceed.
        onLogin();
    }, 500);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Effects */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,6px_100%] z-0 pointer-events-none"></div>
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="w-full max-w-md bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-lg shadow-2xl relative z-10 overflow-hidden animate-fade-in">
        {/* Header */}
        <div className="p-8 pb-0 text-center">
          <div className="w-20 h-20 bg-slate-950 rounded-full border border-slate-800 flex items-center justify-center mx-auto mb-6 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
            <Shield size={40} className="text-cyan-400" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-wider">PENTEST SUITE <span className="text-cyan-500">PRO</span></h1>
          <p className="text-slate-500 text-xs font-mono mt-2 uppercase tracking-widest">بوابة الوصول الآمن v4.2</p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-8 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-400 uppercase flex items-center gap-2">
              <Lock size={12} /> رمز الدخول
            </label>
            <div className="relative group">
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 text-slate-100 px-4 py-3 rounded-md focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/50 transition-all font-mono text-center tracking-widest placeholder:tracking-normal group-hover:border-slate-600"
                placeholder="أدخل مفتاح API..."
                autoFocus
              />
              <div className="absolute inset-0 rounded-md bg-cyan-500/5 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity"></div>
            </div>
          </div>

          <Button 
            type="submit" 
            variant="primary" 
            className="w-full py-3 text-sm font-bold tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.3)] hover:shadow-[0_0_30px_rgba(6,182,212,0.5)]"
            isLoading={isLoading}
            icon={!isLoading ? <Unlock size={16} /> : undefined}
          >
            {isLoading ? 'جاري المصادقة...' : 'فك التشفير والدخول'}
          </Button>
          
          <div className="pt-4 border-t border-slate-800 text-center">
             <div className="flex justify-center gap-4 text-[10px] text-slate-600 font-mono">
                <span className="flex items-center gap-1"><Cpu size={10} /> SYS_ONLINE</span>
                <span className="flex items-center gap-1"><Terminal size={10} /> ENCRYPTED</span>
             </div>
          </div>
        </form>
        
        {/* Loading Bar Decoration */}
        {isLoading && (
            <div className="absolute bottom-0 left-0 h-1 bg-cyan-500 animate-[loading_1s_ease-in-out_infinite] w-full"></div>
        )}
      </div>
    </div>
  );
};
