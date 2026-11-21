import React from 'react';
import type { ExamBlueprint } from '../../types';
import { Layers } from 'lucide-react';

interface ExamBlueprintDisplayProps {
  blueprint: ExamBlueprint;
}

export const ExamBlueprintDisplay: React.FC<ExamBlueprintDisplayProps> = ({ blueprint }) => {
  if (!blueprint || !blueprint.sections) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-4">
        <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Exam Structure & Blueprint
        </h3>
      </div>
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {blueprint.sections.map((section, idx) => (
            <div 
              key={idx} 
              className="p-4 bg-slate-50 dark:bg-slate-800/40 rounded-lg border border-slate-200 dark:border-slate-800"
            >
              <div className="flex justify-between items-center mb-1.5">
                <h4 className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                  {section.name}
                </h4>
                <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 px-2 py-0.5 rounded">
                  {section.weightage}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                <span className="font-medium text-slate-500 mr-1.5">Focus:</span>
                {section.focus}
              </p>
            </div>
          ))}
        </div>
        
        {blueprint.prediction && (
          <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
            <span className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-400 block mb-1">
              Anticipated Paper Pattern
            </span>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed italic bg-slate-50 dark:bg-slate-800/40 p-3 rounded-lg border border-slate-200 dark:border-slate-800">
              "{blueprint.prediction}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default React.memo(ExamBlueprintDisplay);
