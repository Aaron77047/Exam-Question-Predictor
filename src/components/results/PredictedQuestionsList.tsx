import React, { useState, useMemo } from 'react';
import { PredictedQuestion } from '../../types';
import { PredictedQuestionCard } from '../shared/AnalysisCards';
import { Lightbulb, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface PredictedQuestionsListProps {
  questions: PredictedQuestion[];
}

export const PredictedQuestionsList: React.FC<PredictedQuestionsListProps> = ({ questions }) => {
  const [isOpen, setIsOpen] = useState(true);

  const chartData = useMemo(
    () =>
      questions
        .map((q, index) => ({
          name: `Q${index + 1}`,
          probability: q.probability,
          topic: q.topic,
          confidence: q.confidence,
        }))
        .sort((a, b) => b.probability - a.probability),
    [questions]
  );

  const getBarColor = (confidence: string) => {
    switch (confidence) {
      case 'High': return '#10b981';
      case 'Medium': return '#f59e0b';
      case 'Low': return '#f43f5e';
      default: return '#64748b';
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
          <Lightbulb className="h-5 w-5 text-amber-500" />
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Predicted Questions ({questions.length})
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
            {questions.length > 0 && (
              <div className="mt-6 mb-8">
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                  Forecast Likelihood Distribution
                </p>
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" vertical={false} opacity={0.4} />
                      <XAxis 
                        dataKey="name" 
                        tick={{ fill: '#64748b', fontSize: 11 }} 
                        tickLine={false} 
                        axisLine={{ stroke: '#cbd5e1', opacity: 0.5 }} 
                      />
                      <YAxis 
                        domain={[0, 100]} 
                        tickFormatter={(val) => `${val}%`}
                        tick={{ fill: '#64748b', fontSize: 11 }} 
                        tickLine={false} 
                        axisLine={false} 
                      />
                      <Tooltip 
                        formatter={(value: number) => [`${value}%`, 'Probability']}
                        labelFormatter={(label, payload) => payload && payload.length > 0 ? `${label}: ${payload[0].payload.topic}` : label}
                        contentStyle={{ borderRadius: '0.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)', padding: '8px 12px', fontSize: '12px' }}
                      />
                      <Bar dataKey="probability" radius={[4, 4, 0, 0]} barSize={32}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={getBarColor(entry.confidence)} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              {questions.map((item, index) => (
                <PredictedQuestionCard key={index} item={item} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default React.memo(PredictedQuestionsList);
