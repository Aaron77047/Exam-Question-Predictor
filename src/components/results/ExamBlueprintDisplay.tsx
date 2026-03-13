import React from 'react';
import type { ExamBlueprint } from '../../types';
import { History } from 'lucide-react';
import { motion } from 'framer-motion';

interface ExamBlueprintDisplayProps {
    blueprint: ExamBlueprint;
}

export const ExamBlueprintDisplay: React.FC<ExamBlueprintDisplayProps> = ({ blueprint }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg mr-3">
                    <History className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </div>
                Exam Blueprint Reconstruction
            </h3>
            <div className="bg-gray-50/50 dark:bg-gray-800/30 p-6 md:p-8 rounded-xl border border-gray-100 dark:border-gray-700/50 shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
                    {blueprint.sections.map((section, idx) => (
                        <motion.div 
                            key={idx} 
                            className="p-5 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:border-indigo-200 dark:hover:border-indigo-800/50 transition-colors group"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                        >
                            <div className="flex justify-between items-center mb-3 gap-4">
                                <h4 className="font-bold text-gray-900 dark:text-white text-lg leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{section.name}</h4>
                                <span className="text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 dark:bg-indigo-900/30 dark:text-indigo-400 dark:border-indigo-800/50 px-2.5 py-1 rounded-full whitespace-nowrap shadow-sm">
                                    {section.weightage}
                                </span>
                            </div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400 leading-relaxed">
                                <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mr-2">Focus</span>
                                {section.focus}
                            </p>
                        </motion.div>
                    ))}
                </div>
                <motion.div 
                    className="pt-6 border-t border-gray-200/50 dark:border-gray-700/50"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                >
                    <h4 className="text-[10px] font-bold text-indigo-500 dark:text-indigo-400 uppercase tracking-widest mb-3">AI Prediction for Next Exam</h4>
                    <p className="text-sm text-gray-700 dark:text-gray-300 italic leading-relaxed font-medium bg-indigo-50/50 dark:bg-indigo-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800/30">
                        "{blueprint.prediction}"
                    </p>
                </motion.div>
            </div>
        </div>
    );
};