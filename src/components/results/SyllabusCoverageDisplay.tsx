import React from 'react';
import type { SyllabusCoverage } from '../../types';
import { TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface SyllabusCoverageDisplayProps {
    coverage: SyllabusCoverage;
}

export const SyllabusCoverageDisplay: React.FC<SyllabusCoverageDisplayProps> = ({ coverage }) => {
    const data = [
        { name: 'Completed Topics', value: coverage.completedPercentage, color: '#10b981' }, // green-500
        { name: 'Rarely Asked', value: coverage.rarelyAskedPercentage, color: '#f97316' }, // orange-500
        { name: 'Never Asked', value: coverage.neverAskedPercentage, color: '#ef4444' }, // red-500
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg mr-3">
                    <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                Syllabus Coverage Analysis
            </h3>
            <div className="bg-gray-50/50 dark:bg-gray-800/30 p-6 md:p-8 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm">
                <div className="flex flex-col md:flex-row items-center gap-8 mb-8">
                    <div className="w-full md:w-1/3 h-48">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={data}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={40}
                                    outerRadius={80}
                                    paddingAngle={5}
                                    dataKey="value"
                                >
                                    {data.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip 
                                    formatter={(value: number) => [`${value}%`, 'Percentage']}
                                    contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    
                    <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 }}
                            className="text-center bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                        >
                            <div className="text-3xl font-black text-green-600 dark:text-green-400 mb-2 tracking-tight">{coverage.completedPercentage}%</div>
                            <div className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 tracking-widest">Completed Topics</div>
                        </motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                            className="text-center bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                        >
                            <div className="text-3xl font-black text-orange-500 dark:text-orange-400 mb-2 tracking-tight">{coverage.rarelyAskedPercentage}%</div>
                            <div className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 tracking-widest">Rarely Asked</div>
                        </motion.div>
                        <motion.div 
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.3 }}
                            className="text-center bg-white dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm"
                        >
                            <div className="text-3xl font-black text-red-500 dark:text-red-400 mb-2 tracking-tight">{coverage.neverAskedPercentage}%</div>
                            <div className="text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 tracking-widest">Never Asked</div>
                        </motion.div>
                    </div>
                </div>
                
                <div className="pt-6 border-t border-gray-200/50 dark:border-gray-700/50">
                    <h4 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4">High Probability Focus Areas</h4>
                    <div className="flex flex-wrap gap-2.5">
                        {coverage.highProbabilityTopics.map((topic, idx) => (
                            <motion.span 
                                key={idx} 
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 + idx * 0.05 }}
                                className="px-3.5 py-1.5 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-xs font-bold rounded-full border border-green-200 dark:border-green-800/50 shadow-sm hover:bg-green-100 dark:hover:bg-green-900/50 transition-colors cursor-default"
                            >
                                {topic}
                            </motion.span>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
};