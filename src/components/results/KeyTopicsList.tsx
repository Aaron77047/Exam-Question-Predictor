import React, { useState, useMemo } from 'react';
import { KeyTopic } from '../../types';
import { KeyTopicCard } from '../shared/AnalysisCards';
import { TrendingUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface KeyTopicsListProps {
  topics: KeyTopic[];
}

export const KeyTopicsList: React.FC<KeyTopicsListProps> = ({ topics }) => {
  const [isOpen, setIsOpen] = useState(true);

  const chartData = useMemo(
    () =>
      topics
        .map((t) => ({
          name: t.topic,
          frequency:
            t.yearlyFrequency?.reduce((sum, yf) => sum + yf.count, 0) ||
            t.frequency,
          trend: t.trend,
        }))
        .sort((a, b) => b.frequency - a.frequency),
    [topics]
  );

  const getBarColor = (trend: string) => {
    switch (trend) {
      case 'Increasing': return '#10b981';
      case 'Stable': return '#3b82f6';
      case 'Decreasing': return '#f43f5e';
      default: return '#8b5cf6';
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 shadow-xs border border-slate-200 dark:border-slate-800">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex justify-between items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg cursor-pointer"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-emerald-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Key Topics ({topics.length})
          </h3>
        </div>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            {topics.length > 0 && (
              <div className="mt-6 mb-8">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                  Historical Recurrence Frequency
                </p>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" horizontal={true} vertical={false} opacity={0.4} />
                      <XAxis 
                        type="number" 
                        tick={{ fill: '#64748b', fontSize: 11 }} 
                        tickLine={false} 
                        axisLine={{ stroke: '#cbd5e1', opacity: 0.5 }} 
                      />
                      <YAxis 
                        dataKey="name" 
                        type="category" 
                        width={130} 
                        tick={{ fill: '#64748b', fontSize: 11 }} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <Tooltip 
                        formatter={(value: number) => [value, 'Total Occurrences']}
                        contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '8px 12px', fontSize: '12px' }}
                      />
                      <Bar dataKey="frequency" radius={[0, 4, 4, 0]} barSize={18}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarColor(entry.trend)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
              {topics.map((item, index) => (
                <KeyTopicCard key={index} item={item} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(KeyTopicsList);
