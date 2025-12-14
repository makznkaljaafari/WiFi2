import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  noPadding?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, className = '', noPadding = false }) => {
  return (
    <div className={`bg-slate-900 border border-slate-800 rounded-lg overflow-hidden relative group ${className}`}>
      <div className={noPadding ? '' : 'p-4'}>
        {children}
      </div>
    </div>
  );
};

export const CardHeader: React.FC<{title: React.ReactNode, icon?: React.ReactNode, action?: React.ReactNode}> = ({ title, icon, action }) => (
    <div className="flex justify-between items-center mb-6">
        <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
            {icon}
            {title}
        </h3>
        {action}
    </div>
);