import React from 'react';
import type { QuestionPattern } from '../../types';
import { Lightbulb } from 'lucide-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

interface QuestionPatternAnalysisProps {
    patterns: QuestionPattern[];
}

const COLORS = ['#f59e0b', '#3b82f6', '#10b981', '#ef4444', '#8b5cf6', '#ec4899'];

export const QuestionPatternAnalysis: React.FC<QuestionPatternAnalysisProps> = ({ patterns }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-yellow-100 dark:bg-yellow-900/50 p-2 rounded-lg mr-3">
                    <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                Question Pattern Detection
            </h3>
            
            <div className="flex flex-col lg:flex-row gap-8 items-center">
                <div className="w-full lg:w-1/3 h-64">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={patterns}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="percentage"
                                nameKey="pattern"
                            >
                                {patterns.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip 
                                formatter={(value: number) => [`${value}%`, 'Percentage']}
                                contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                
                <div className="w-full lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-5">
                    {patterns.map((p, idx) => (
                        <motion.div 
                            key={idx} 
                            className="bg-gray-50/50 dark:bg-gray-800/30 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm hover:border-yellow-200 dark:hover:border-yellow-800/50 transition-colors group"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                    <span className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">{p.pattern}</span>
                                </div>
                                <span className="text-xl font-black text-gray-700 dark:text-gray-300 tracking-tight">{p.percentage}%</span>
                            </div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 leading-relaxed">
                                {p.description}
                            </p>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};