import React from 'react';
import type { KeyTopic } from '../../types';
import { BarChart as BarChartIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';

interface TopicHeatmapProps {
    topics: KeyTopic[];
}

export const TopicHeatmap: React.FC<TopicHeatmapProps> = ({ topics }) => {
    // Extract unique years
    const allYears = Array.from(new Set(
        topics.flatMap(t => t.yearlyFrequency.map(yf => yf.year))
    )).sort();

    // Prepare data for Recharts
    const chartData = topics.map(topic => {
        const dataPoint: any = { name: topic.topic };
        allYears.forEach(year => {
            const yearData = topic.yearlyFrequency.find(yf => yf.year === year);
            dataPoint[year] = yearData ? yearData.count : 0;
        });
        return dataPoint;
    });

    const getIntensity = (count: number) => {
        if (count === 0) return 'bg-gray-100 dark:bg-gray-800';
        if (count === 1) return 'bg-blue-100 dark:bg-blue-900/30';
        if (count === 2) return 'bg-blue-300 dark:bg-blue-700/50';
        if (count >= 3) return 'bg-blue-600 dark:bg-blue-500';
        return 'bg-gray-100 dark:bg-gray-800';
    };

    const getTextColor = (count: number) => {
        if (count >= 3) return 'text-white';
        return 'text-gray-800 dark:text-gray-200';
    };

    // Colors for different years in the bar chart
    const yearColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-indigo-100 dark:bg-indigo-900/50 p-2 rounded-lg mr-3">
                    <BarChartIcon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                </div>
                Topic Frequency Heatmap
            </h3>
            
            <div className="mb-8 h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={chartData}
                        margin={{
                            top: 20,
                            right: 30,
                            left: 20,
                            bottom: 5,
                        }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: '#6b7280', fontSize: 12 }} tickLine={false} axisLine={{ stroke: '#e5e7eb' }} />
                        <YAxis tick={{ fill: '#6b7280', fontSize: 12 }} tickLine={false} axisLine={false} />
                        <Tooltip 
                            contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
                            cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                        />
                        <Legend wrapperStyle={{ paddingTop: '20px' }} />
                        {allYears.map((year, index) => (
                            <Bar key={year} dataKey={year} stackId="a" fill={yearColors[index % yearColors.length]} radius={[index === allYears.length - 1 ? 4 : 0, index === allYears.length - 1 ? 4 : 0, 0, 0]} />
                        ))}
                    </BarChart>
                </ResponsiveContainer>
            </div>

            <div className="overflow-x-auto bg-gray-50/50 dark:bg-gray-800/30 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm custom-scrollbar">
                <table className="min-w-full border-collapse">
                    <thead>
                        <tr>
                            <th className="p-3 text-left text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest border-b border-gray-200 dark:border-gray-700">Topic</th>
                            {allYears.map(year => (
                                <th key={year} className="p-3 text-center text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest border-b border-gray-200 dark:border-gray-700">{year}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {topics.map((topic, idx) => (
                            <motion.tr 
                                key={idx} 
                                className="hover:bg-white dark:hover:bg-gray-800 transition-colors group"
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: idx * 0.05 }}
                            >
                                <td className="p-3 text-sm font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-100 dark:border-gray-700/50 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{topic.topic}</td>
                                {allYears.map(year => {
                                    const yearData = topic.yearlyFrequency.find(yf => yf.year === year);
                                    const count = yearData ? yearData.count : 0;
                                    return (
                                        <td key={year} className="p-1.5 border-b border-gray-100 dark:border-gray-700/50">
                                            <motion.div 
                                                whileHover={{ scale: 1.05 }}
                                                className={`w-full h-10 flex items-center justify-center rounded-lg text-xs font-bold shadow-sm cursor-default ${getIntensity(count)} ${getTextColor(count)}`} 
                                                title={`${count} questions in ${year}`}
                                            >
                                                {count > 0 ? count : ''}
                                            </motion.div>
                                        </td>
                                    );
                                })}
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
                <div className="mt-6 flex items-center space-x-5 text-[10px] font-bold uppercase text-gray-500 dark:text-gray-400 tracking-widest bg-white dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700 shadow-sm w-fit">
                    <span>Intensity:</span>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-gray-100 dark:bg-gray-800 rounded shadow-sm border border-gray-200 dark:border-gray-700"></div>
                        <span>0</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-blue-100 dark:bg-blue-900/30 rounded shadow-sm border border-blue-200 dark:border-blue-800/50"></div>
                        <span>1</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-blue-300 dark:bg-blue-700/50 rounded shadow-sm border border-blue-400 dark:border-blue-600/50"></div>
                        <span>2</span>
                    </div>
                    <div className="flex items-center space-x-2">
                        <div className="w-4 h-4 bg-blue-600 dark:bg-blue-500 rounded shadow-sm border border-blue-700 dark:border-blue-400/50"></div>
                        <span>3+</span>
                    </div>
                </div>
            </div>
        </div>
    );
};
