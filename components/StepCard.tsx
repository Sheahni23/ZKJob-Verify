import React from 'react';

interface StepCardProps {
  title: string;
  icon: React.ReactNode;
  active: boolean;
  completed: boolean;
  onClick?: () => void;
}

export const StepCard: React.FC<StepCardProps> = ({ title, icon, active, completed, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className={`relative p-6 rounded-xl border transition-all duration-300 cursor-pointer
        ${active 
          ? 'border-emerald-500 bg-slate-800 shadow-lg shadow-emerald-900/20' 
          : 'border-slate-700 bg-slate-900/50 hover:bg-slate-800/80 hover:border-slate-600'}
        ${completed ? 'border-emerald-500/50 opacity-75' : ''}
      `}
    >
      <div className="flex items-center gap-4">
        <div className={`p-3 rounded-lg ${active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}>
          {icon}
        </div>
        <div>
          <h3 className={`font-semibold ${active ? 'text-white' : 'text-slate-300'}`}>{title}</h3>
          <p className="text-xs text-slate-500 mt-1">
            {completed ? 'Completed' : active ? 'In Progress' : 'Pending'}
          </p>
        </div>
        {completed && (
          <div className="absolute top-4 right-4 w-3 h-3 bg-emerald-500 rounded-full shadow-[0_0_10px_#10b981]" />
        )}
      </div>
    </div>
  );
};