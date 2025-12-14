import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'outline';
  className?: string;
  pulsing?: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ 
  children, 
  variant = 'neutral', 
  className = '',
  pulsing = false 
}) => {
  const variants = {
    success: "bg-emerald-950/40 text-emerald-400 border-emerald-900/50",
    warning: "bg-amber-950/40 text-amber-400 border-amber-900/50",
    danger: "bg-rose-950/40 text-rose-400 border-rose-900/50",
    info: "bg-cyan-950/40 text-cyan-400 border-cyan-900/50",
    neutral: "bg-slate-800/50 text-slate-400 border-slate-700/50",
    outline: "bg-transparent text-slate-400 border-slate-700",
  };

  return (
    <span className={`
      inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border
      ${variants[variant]} 
      ${className}
    `}>
      {pulsing && (
        <span className="relative flex h-2 w-2">
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${variant === 'success' ? 'bg-emerald-400' : 'bg-current'}`}></span>
          <span className={`relative inline-flex rounded-full h-2 w-2 ${variant === 'success' ? 'bg-emerald-500' : 'bg-current'}`}></span>
        </span>
      )}
      {children}
    </span>
  );
};