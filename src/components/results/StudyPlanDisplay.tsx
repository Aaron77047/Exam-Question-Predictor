import React from 'react';
import type { StudyTask } from '../../types';
import { Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface StudyPlanDisplayProps {
    plan: StudyTask[];
}

export const StudyPlanDisplay: React.FC<StudyPlanDisplayProps> = ({ plan }) => {
    const getPriorityColor = (priority: 'High' | 'Medium' | 'Low') => {
        if (priority === 'High') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
        if (priority === 'Medium') return 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-900/20 border-orange-200 dark:border-orange-800';
        return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-purple-100 dark:bg-purple-900/50 p-2 rounded-lg mr-3">
                    <Sparkles className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                Smart Study Planner
            </h3>
            <div className="space-y-4">
                {plan.map((dayPlan, idx) => (
                    <motion.div 
                        key={idx} 
                        className="bg-gray-50/50 dark:bg-gray-800/30 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm flex gap-5 hover:border-purple-200 dark:hover:border-purple-800/50 transition-colors group"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                    >
                        <div className="flex-shrink-0 w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50 rounded-xl flex items-center justify-center font-black text-lg shadow-sm group-hover:scale-105 transition-transform">
                            {dayPlan.day}
                        </div>
                        <div className="flex-grow">
                            <div className="flex justify-between items-start mb-3 gap-4">
                                <h4 className="font-bold text-gray-900 dark:text-white text-lg leading-snug">{dayPlan.topic}</h4>
                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border shadow-sm whitespace-nowrap ${getPriorityColor(dayPlan.priority)}`}>
                                    {dayPlan.priority} Priority
                                </span>
                            </div>
                            <ul className="space-y-2">
                                {dayPlan.tasks.map((task, tIdx) => (
                                    <li key={tIdx} className="text-sm font-medium text-gray-600 dark:text-gray-400 flex items-start">
                                        <span className="mr-3 text-purple-400 dark:text-purple-500 mt-0.5">•</span>
                                        <span className="leading-relaxed">{task}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};