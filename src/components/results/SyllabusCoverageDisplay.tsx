import React from 'react';
import type { SyllabusCoverage } from '../../types';
import { Target } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface SyllabusCoverageDisplayProps {
  coverage: SyllabusCoverage;
}

export const SyllabusCoverageDisplay: React.FC<SyllabusCoverageDisplayProps> = ({ coverage }) => {
  if (!coverage) return null;

  const data = [
    { name: 'Frequently Tested', value: coverage.completedPercentage, color: '#10b981' },
    { name: 'Occasionally Asked', value: coverage.rarelyAskedPercentage, color: '#f59e0b' },
    { name: 'Rare / Untested', value: coverage.neverAskedPercentage, color: '#f43f5e' },
  ];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-4">
        <Target className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Syllabus Coverage Breakdown
        </h3>
      </div>
      
      <div className="flex flex-col md:flex-row items-center gap-6 mb-6">
        <div className="w-full md:w-1/3 h-52">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={75}
                paddingAngle={4}
                dataKey="value"
                stroke="none"
              >
                {data.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value: number) => [`${value}%`, 'Percentage']}
                contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '8px 12px', fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
        
        <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="text-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
              {coverage.completedPercentage}%
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
              Frequently Tested
            </div>
          </div>
          <div className="text-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="text-2xl font-bold text-amber-500 dark:text-amber-400 tabular-nums">
              {coverage.rarelyAskedPercentage}%
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
              Occasionally Asked
            </div>
          </div>
          <div className="text-center bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
            <div className="text-2xl font-bold text-rose-500 dark:text-rose-400 tabular-nums">
              {coverage.neverAskedPercentage}%
            </div>
            <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-1">
              Untested Syllabus
            </div>
          </div>
        </div>
      </div>
      
      {coverage.highProbabilityTopics && coverage.highProbabilityTopics.length > 0 && (
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block mb-2">
            High Priority Topic Areas
          </span>
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {coverage.highProbabilityTopics.map((topic, idx) => (
              <span key={idx} className="text-slate-700 dark:text-slate-300 font-medium">
                {topic}{idx < coverage.highProbabilityTopics.length - 1 ? ' ·' : ''}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(SyllabusCoverageDisplay);
