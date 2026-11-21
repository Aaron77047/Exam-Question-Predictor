import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, Cell } from 'recharts';
import type { PredictedQuestion } from '../../types';

interface PredictionProbabilityChartProps {
  questions: PredictedQuestion[];
}

export const PredictionProbabilityChart: React.FC<PredictionProbabilityChartProps> = ({ questions }) => {
  const chartData = useMemo(
    () =>
      (questions ?? []).slice(0, 7).map((q, idx) => {
        let score = 50;
        if (q.confidence === 'High') score = 90 - idx * 2;
        else if (q.confidence === 'Medium') score = 68 - idx * 2;
        else score = 45 - idx * 2;

        return {
          name: `Q${idx + 1}`,
          question: q.question,
          topic: q.topic,
          confidence: q.confidence,
          probability: Math.max(30, q.probability ?? score),
        };
      }),
    [questions]
  );

  if (!questions || questions.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-slate-400">
        No predictions generated yet.
      </div>
    );
  }

  const getConfidenceColor = (confidence: string) => {
    switch (confidence) {
      case 'High':
        return '#10b981';
      case 'Medium':
        return '#f59e0b';
      default:
        return '#ef4444';
    }
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Prediction Probability Distribution
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Likelihood score estimated from recurrence and pattern weight
          </p>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.2} />
            <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'currentColor' }} className="text-slate-600 dark:text-slate-400" />
            <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'currentColor' }} unit="%" className="text-slate-600 dark:text-slate-400" />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  const data = payload[0].payload;
                  return (
                    <div className="max-w-xs rounded-lg border border-slate-200 bg-white p-3 shadow-md dark:border-slate-800 dark:bg-slate-900 text-xs space-y-1">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{data.name}: {data.topic}</p>
                      <p className="text-slate-600 dark:text-slate-400 italic line-clamp-2">"{data.question}"</p>
                      <div className="pt-1 flex items-center justify-between border-t border-slate-100 dark:border-slate-800">
                        <span className="font-medium text-slate-500">Confidence: {data.confidence}</span>
                        <span className="font-bold text-indigo-600 dark:text-indigo-400">{data.probability}%</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="probability" radius={[6, 6, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getConfidenceColor(entry.confidence)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
