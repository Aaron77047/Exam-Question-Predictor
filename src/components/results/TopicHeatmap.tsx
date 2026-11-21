import React, { useMemo } from 'react';
import type { KeyTopic } from '../../types';
import { BarChart as BarChartIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface TopicHeatmapProps {
  topics: KeyTopic[];
}

export const TopicHeatmap: React.FC<TopicHeatmapProps> = ({ topics }) => {
  const { allYears, chartData } = useMemo(() => {
    if (!topics || topics.length === 0) {
      return { allYears: [] as string[], chartData: [] as Array<Record<string, string | number>> };
    }

    const years = Array.from(
      new Set(topics.flatMap((t) => (t.yearlyFrequency || []).map((yf) => yf.year)))
    ).sort();

    const data = topics.map((topic) => {
      const dataPoint: Record<string, string | number> = { name: topic.topic };
      years.forEach((year) => {
        const yearData = (topic.yearlyFrequency || []).find((yf) => yf.year === year);
        dataPoint[year] = yearData ? yearData.count : 0;
      });
      return dataPoint;
    });

    return { allYears: years, chartData: data };
  }, [topics]);

  if (!topics || topics.length === 0) return null;

  const getIntensity = (count: number) => {
    if (count === 0) return 'bg-slate-100 dark:bg-slate-800 text-slate-400';
    if (count === 1) return 'bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300';
    if (count === 2) return 'bg-indigo-300 dark:bg-indigo-800/80 text-indigo-950 dark:text-indigo-100 font-semibold';
    return 'bg-indigo-600 text-white font-bold';
  };

  const yearColors = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#f43f5e', '#8b5cf6', '#ec4899', '#14b8a6'];

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <div className="flex items-center gap-2 mb-4">
        <BarChartIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          Topic Recurrence Heatmap & Distribution
        </h3>
      </div>
      
      {allYears.length > 0 && (
        <div className="mb-6 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
              barGap={4}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={false} opacity={0.4} />
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#64748b', fontSize: 11 }} 
                tickLine={false} 
                axisLine={{ stroke: '#cbd5e1', opacity: 0.5 }} 
                interval={0}
                angle={-15}
                textAnchor="end"
              />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '8px 12px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ paddingTop: '16px', fontSize: '11px' }} iconType="circle" />
              {allYears.map((year, index) => (
                <Bar 
                  key={year} 
                  dataKey={year} 
                  stackId="a" 
                  fill={yearColors[index % yearColors.length]} 
                  barSize={28}
                />
              ))}
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {allYears.length > 0 && (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <th className="py-2.5 px-3 text-left font-semibold">Topic</th>
                {allYears.map(year => (
                  <th key={year} className="py-2.5 px-3 text-center font-semibold">{year}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topics.map((topic, idx) => (
                <tr 
                  key={idx} 
                  className="border-b border-slate-100 dark:border-slate-800/60 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-2 px-3 font-medium text-slate-800 dark:text-slate-200">{topic.topic}</td>
                  {allYears.map(year => {
                    const yearData = (topic.yearlyFrequency || []).find(yf => yf.year === year);
                    const count = yearData ? yearData.count : 0;
                    return (
                      <td key={year} className="py-1 px-2 text-center">
                        <div 
                          className={`w-8 h-7 mx-auto flex items-center justify-center rounded text-xs tabular-nums ${getIntensity(count)}`} 
                          title={`${count} questions in ${year}`}
                        >
                          {count > 0 ? count : '-'}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          
          <div className="mt-4 flex items-center gap-4 text-[11px] text-slate-500 dark:text-slate-400">
            <span>Frequency:</span>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-slate-100 dark:bg-slate-800 rounded"></div>
              <span>0</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-indigo-100 dark:bg-indigo-950/60 rounded"></div>
              <span>1</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-indigo-300 dark:bg-indigo-800/80 rounded"></div>
              <span>2</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 bg-indigo-600 rounded"></div>
              <span>3+</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(TopicHeatmap);
