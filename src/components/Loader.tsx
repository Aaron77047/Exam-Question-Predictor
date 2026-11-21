import React from 'react';
import { BrainCircuit } from 'lucide-react';

export const Loader: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[360px] p-8 text-center">
      <div className="relative mb-6">
        <div className="p-4 bg-indigo-50 dark:bg-indigo-950/60 rounded-2xl border border-indigo-100 dark:border-indigo-900/40 text-indigo-600 dark:text-indigo-400">
          <BrainCircuit className="h-8 w-8 animate-pulse" />
        </div>
      </div>
      <h3 className="text-base font-bold text-slate-900 dark:text-white tracking-tight mb-1.5">
        Analyzing Examination Papers
      </h3>
      <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm leading-relaxed">
        Extracting topics, computing recurrence velocity, and synthesizing question predictions...
      </p>
    </div>
  );
};

export default Loader;