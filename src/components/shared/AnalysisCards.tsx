import React, { useState } from 'react';
import type { PredictedQuestion, KeyTopic } from '../../types';
import { ChevronDown, ArrowUp, ArrowDown, Minus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const ConfidenceBadge: React.FC<{ confidence: 'High' | 'Medium' | 'Low'; probability?: number }> = ({ confidence, probability }) => {
    const confidenceStyles = {
        High: 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800/50',
        Medium: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800/50',
        Low: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50',
    };

    const getProbColor = (prob: number) => {
        if (prob >= 80) return 'text-green-600 dark:text-green-400';
        if (prob >= 60) return 'text-yellow-600 dark:text-yellow-400';
        if (prob >= 40) return 'text-orange-600 dark:text-orange-400';
        return 'text-red-600 dark:text-red-400';
    };

    return (
        <div className="flex flex-col items-end gap-1.5">
            <span className={`px-2.5 py-1 text-xs font-bold rounded-full border shadow-sm ${confidenceStyles[confidence]}`}>
                {confidence} Confidence
            </span>
            {probability !== undefined && (
                <span className={`text-[10px] font-bold uppercase tracking-widest ${getProbColor(probability)}`}>
                    Prob: {probability}%
                </span>
            )}
        </div>
    );
};

export const PredictedQuestionCard: React.FC<{ item: PredictedQuestion }> = ({ item }) => {
    const [isDetailsVisible, setIsDetailsVisible] = useState(false);

    return (
        <motion.div 
            layout
            className="bg-white dark:bg-gray-800 p-5 md:p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800/50 transition-all duration-300 flex flex-col group"
        >
            <div className="flex justify-between items-start mb-3 gap-4">
                <h4 className="font-bold text-gray-900 dark:text-white flex-1 text-lg leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.question}</h4>
                <div className="flex-shrink-0 mt-1">
                    <ConfidenceBadge confidence={item.confidence} probability={item.probability} />
                </div>
            </div>
            <div className="inline-flex items-center px-3 py-1 rounded-lg bg-gray-50 dark:bg-gray-700/50 border border-gray-100 dark:border-gray-600 w-fit mb-5">
                <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mr-2">Topic</span>
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{item.topic}</span>
            </div>
            
            <div className="mt-auto space-y-3">
                 <button 
                    onClick={() => setIsDetailsVisible(!isDetailsVisible)}
                    className="flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 focus:outline-none transition-colors"
                    aria-expanded={isDetailsVisible}
                >
                    {isDetailsVisible ? 'Hide Details' : 'Show Analysis & Practice'}
                    <motion.div
                        animate={{ rotate: isDetailsVisible ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <ChevronDown className="h-4 w-4 ml-1.5" />
                    </motion.div>
                </button>

                <AnimatePresence>
                    {isDetailsVisible && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: 'easeInOut' }}
                            className="overflow-hidden"
                        >
                            <div className="space-y-4 bg-gray-50/80 dark:bg-gray-800/50 p-5 rounded-xl border border-gray-100 dark:border-gray-700/50 mt-4">
                                <div>
                                    <span className="text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest block mb-2">Explainable AI Reason</span>
                                    <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                                        {item.reason}
                                    </p>
                                </div>
                                <div className="pt-4 border-t border-gray-200/50 dark:border-gray-700/50">
                                    <span className="text-[10px] font-bold text-blue-500 dark:text-blue-400 uppercase tracking-widest block mb-2">Practice Question</span>
                                    <p className="text-sm italic text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                                        "{item.practiceQuestion}"
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

const TrendIndicator: React.FC<{ trend: 'Increasing' | 'Stable' | 'Decreasing' }> = ({ trend }) => {
    const trendInfo = {
        Increasing: {
            icon: <ArrowUp className="h-3.5 w-3.5" />,
            color: 'text-green-700 dark:text-green-400',
            bgColor: 'bg-green-50 dark:bg-green-900/30',
            borderColor: 'border-green-200 dark:border-green-800/50'
        },
        Stable: {
            icon: <Minus className="h-3.5 w-3.5" />,
            color: 'text-gray-700 dark:text-gray-400',
            bgColor: 'bg-gray-50 dark:bg-gray-800/50',
            borderColor: 'border-gray-200 dark:border-gray-700'
        },
        Decreasing: {
            icon: <ArrowDown className="h-3.5 w-3.5" />,
            color: 'text-red-700 dark:text-red-400',
            bgColor: 'bg-red-50 dark:bg-red-900/30',
            borderColor: 'border-red-200 dark:border-red-800/50'
        }
    };

    const { icon, color, bgColor, borderColor } = trendInfo[trend];

    return (
        <div className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-bold border shadow-sm ${bgColor} ${color} ${borderColor}`}>
            {icon}
            <span className="tracking-wide">{trend}</span>
        </div>
    );
};

export const KeyTopicCard: React.FC<{ item: KeyTopic }> = ({ item }) => (
    <motion.div 
        whileHover={{ y: -2 }}
        className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md hover:border-blue-200 dark:hover:border-blue-800/50 transition-all duration-300 group"
    >
        <div className="flex flex-col h-full">
            <div className="flex-grow">
                <div className="flex justify-between items-start gap-3 mb-4">
                    <h4 className="font-bold text-gray-900 dark:text-white leading-snug group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">{item.topic}</h4>
                    <span className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800/50 px-2.5 py-1 rounded-full whitespace-nowrap shadow-sm">
                        Freq: {item.frequency}
                    </span>
                </div>
            </div>
            <div className="mt-auto flex-shrink-0 pt-2">
                <TrendIndicator trend={item.trend} />
            </div>
        </div>
    </motion.div>
);
