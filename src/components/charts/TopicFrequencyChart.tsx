import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import type { KeyTopic } from '../../types';

interface TopicFrequencyChartProps {
  topics: KeyTopic[];
}

export const TopicFrequencyChart: React.FC<TopicFrequencyChartProps> = ({ topics }) => {
  const chartData = useMemo(
    () =>
      (topics ?? []).slice(0, 8).map((t) => ({
        name: t.topic.length > 20 ? `${t.topic.slice(0, 18)}…` : t.topic,
        fullName: t.topic,
        frequency: t.frequency,
        trend: t.trend,
      })),
    [topics]
  );

  if (!topics || topics.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        No topic data available for frequency chart.
      </div>
    );
  }

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'Increasing':
        return '#10b981'; // emerald-500
      case 'Decreasing':
        return '#ef4444'; // red-500
      default:
        return '#6366f1'; // indigo-500
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Topic Frequency Analysis
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Historical appearance count across uploaded exam papers
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Increasing
          </span>
          <span className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400">
            <span className="w-2 h-2 rounded-full bg-indigo-500" /> Stable
          </span>
          <span className="inline-flex items-center gap-1 text-red-600 dark:text-red-400">
            <span className="w-2 h-2 rounded-full bg-red-500" /> Decreasing
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 11, fill: 'currentColor' }}
              interval={0}
              angle={-20}
              textAnchor="end"
              height={50}
              className="text-slate-600 dark:text-slate-400"
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-600 dark:text-slate-400"
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white p-2.5 shadow-md dark:border-slate-800 dark:bg-slate-900 text-xs">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">{data.fullName}</p>
                      <p className="text-slate-600 dark:text-slate-400 mt-1">
                        Frequency: <span className="font-bold text-indigo-600 dark:text-indigo-400">{data.frequency} times</span>
                      </p>
                      <p className="text-slate-600 dark:text-slate-400">
                        Trend: <span className="font-bold">{data.trend}</span>
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="frequency" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getTrendColor(entry.trend)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
