import React, { useMemo } from 'react';
import { Gauge } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DifficultyIndicatorProps {
  trend: string;
  history?: { year: string; level: string }[];
}

export const DifficultyIndicator: React.FC<DifficultyIndicatorProps> = ({ trend, history }) => {
  const trendInfo = {
    Easy: { 
      bg: 'bg-emerald-50/60 dark:bg-emerald-950/20', 
      border: 'border-emerald-200 dark:border-emerald-800/60', 
      text: 'text-emerald-800 dark:text-emerald-300',
      message: 'The difficulty has remained consistently accessible across past exams.' 
    },
    Moderate: { 
      bg: 'bg-indigo-50/60 dark:bg-indigo-950/20', 
      border: 'border-indigo-200 dark:border-indigo-800/60', 
      text: 'text-indigo-800 dark:text-indigo-300',
      message: 'The exam complexity has been balanced and steady.' 
    },
    Increasing: { 
      bg: 'bg-rose-50/60 dark:bg-rose-950/20', 
      border: 'border-rose-200 dark:border-rose-800/60', 
      text: 'text-rose-800 dark:text-rose-300',
      message: 'Historical papers show an upward trend toward higher difficulty.' 
    },
    Unpredictable: { 
      bg: 'bg-amber-50/60 dark:bg-amber-950/20', 
      border: 'border-amber-200 dark:border-amber-800/60', 
      text: 'text-amber-800 dark:text-amber-300',
      message: 'Difficulty swings between cycles; prepare across foundational and advanced levels.' 
    },
  };

  const info = trendInfo[trend as keyof typeof trendInfo] || { 
    bg: 'bg-slate-50 dark:bg-slate-900', 
    border: 'border-slate-200 dark:border-slate-800', 
    text: 'text-slate-800 dark:text-slate-300',
    message: 'Difficulty trend could not be conclusively determined.' 
  };

  const chartData = useMemo(
    () =>
      history?.map((h) => ({
        year: h.year,
        levelValue:
          h.level === 'Easy' ? 1 : h.level === 'Moderate' ? 2 : h.level === 'Hard' ? 3 : 0,
        level: h.level,
      })) || [],
    [history]
  );

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-4">
        <Gauge className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Difficulty Trend Analysis
        </h3>
      </div>

      <div className={`${info.bg} border ${info.border} ${info.text} p-4 sm:p-5 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6`}>
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 block mb-0.5">
            Predicted Difficulty
          </span>
          <span className="font-bold text-2xl tracking-tight">{trend}</span>
        </div>
        <p className="text-xs font-medium leading-relaxed max-w-md">
          {info.message}
        </p>
      </div>

      {history && history.length > 0 && (
        <div>
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-4">
            Historical Progression Across Examination Cycles
          </div>
          
          <div className="h-56 w-full mb-6">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={false} opacity={0.4} />
                <XAxis 
                  dataKey="year" 
                  tick={{ fill: '#64748b', fontSize: 11 }} 
                  tickLine={false} 
                  axisLine={{ stroke: '#cbd5e1', opacity: 0.5 }} 
                />
                <YAxis 
                  domain={[0, 4]} 
                  ticks={[1, 2, 3]} 
                  tickFormatter={(val) => val === 1 ? 'Easy' : val === 2 ? 'Moderate' : val === 3 ? 'Hard' : ''}
                  tick={{ fill: '#64748b', fontSize: 11 }} 
                  tickLine={false} 
                  axisLine={false} 
                />
                <Tooltip 
                  formatter={(value: number, name: string, props: any) => [props.payload.level, 'Difficulty']}
                  contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '8px 12px', fontSize: '12px' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="levelValue" 
                  stroke="#4f46e5" 
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }}
                  activeDot={{ r: 6, fill: '#4f46e5' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto pb-2">
            {history.map((h, idx) => (
              <div 
                key={idx} 
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-xs shrink-0"
              >
                <span className="font-semibold text-slate-800 dark:text-slate-200">{h.year}:</span>
                <span className={`font-bold ${
                  h.level === 'Easy' ? 'text-emerald-600 dark:text-emerald-400' :
                  h.level === 'Moderate' ? 'text-indigo-600 dark:text-indigo-400' :
                  h.level === 'Hard' ? 'text-rose-600 dark:text-rose-400' :
                  'text-slate-600 dark:text-slate-400'
                }`}>
                  {h.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(DifficultyIndicator);
