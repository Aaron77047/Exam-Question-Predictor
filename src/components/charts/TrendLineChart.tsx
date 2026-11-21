import React, { useMemo } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import type { KeyTopic } from '../../types';
import { aggregateYearlyFrequencyTimeline } from '../../utils/trendAnalysis';

interface TrendLineChartProps {
  topics: KeyTopic[];
}

const LINE_COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];

export const TrendLineChart: React.FC<TrendLineChartProps> = ({ topics }) => {
  const topTopics = useMemo(() => (topics ?? []).slice(0, 5), [topics]);
  const chartData = useMemo(
    () => aggregateYearlyFrequencyTimeline(topTopics),
    [topTopics]
  );

  if (!chartData || chartData.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        No chronological trend data found across years.
      </div>
    );
  }

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Multi-Year Topic Evolution
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Appearance momentum of key examination concepts over time
          </p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
            <XAxis
              dataKey="year"
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-600 dark:text-slate-400"
            />
            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-600 dark:text-slate-400"
            />
            <Tooltip
              content={({ active, payload, label }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-md dark:border-slate-800 dark:bg-slate-900 text-xs space-y-1">
                      <p className="font-semibold text-slate-800 dark:text-slate-100">Year: {label}</p>
                      {payload.map((item, idx) => (
                        <p key={idx} style={{ color: item.color }} className="flex justify-between gap-4 font-medium">
                          <span>{item.name}:</span>
                          <span>{item.value} questions</span>
                        </p>
                      ))}
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }}
            />
            {topTopics.map((t, idx) => (
              <Line
                key={t.topic}
                type="monotone"
                dataKey={t.topic}
                name={t.topic.length > 18 ? `${t.topic.slice(0, 16)}…` : t.topic}
                stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                strokeWidth={2.5}
                dot={{ r: 4 }}
                activeDot={{ r: 6 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
