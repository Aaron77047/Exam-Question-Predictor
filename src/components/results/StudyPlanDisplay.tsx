import React from 'react';
import type { StudyTask } from '../../types';
import { Calendar } from 'lucide-react';

interface StudyPlanDisplayProps {
  plan: StudyTask[];
}

export const StudyPlanDisplay: React.FC<StudyPlanDisplayProps> = ({ plan }) => {
  const getPriorityColor = (priority: 'High' | 'Medium' | 'Low') => {
    if (priority === 'High') return 'text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800';
    if (priority === 'Medium') return 'text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800';
    return 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800';
  };

  if (!plan || plan.length === 0) return null;

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-4">
        <Calendar className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Suggested Preparation Schedule
        </h3>
      </div>
      <div className="space-y-3">
        {plan.map((dayPlan, idx) => (
          <div 
            key={idx} 
            className="bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start gap-3.5"
          >
            <div className="shrink-0 px-2.5 py-1.5 bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 border border-slate-200 dark:border-slate-700 rounded-md font-bold text-xs self-start">
              {dayPlan.day}
            </div>
            <div className="grow">
              <div className="flex justify-between items-center mb-2">
                <h4 className="font-semibold text-slate-900 dark:text-white text-xs sm:text-sm">
                  {dayPlan.topic}
                </h4>
                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getPriorityColor(dayPlan.priority)}`}>
                  {dayPlan.priority} Priority
                </span>
              </div>
              <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                {dayPlan.tasks.map((task, tIdx) => (
                  <li key={tIdx} className="flex items-start gap-2">
                    <span className="text-slate-400 select-none">·</span>
                    <span className="leading-relaxed">{task}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default React.memo(StudyPlanDisplay);
