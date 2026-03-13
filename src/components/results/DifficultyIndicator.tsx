import React from 'react';
import { Gauge } from 'lucide-react';
import { motion } from 'framer-motion';

interface DifficultyIndicatorProps {
    trend: string;
    history?: { year: string; level: string }[];
}

export const DifficultyIndicator: React.FC<DifficultyIndicatorProps> = ({ trend, history }) => {
    const trendInfo = {
        Easy: { 
            bg: 'bg-green-50 dark:bg-green-900/20', 
            border: 'border-green-500', 
            text: 'text-green-800 dark:text-green-300',
            message: 'The difficulty has remained consistently easy.' 
        },
        Moderate: { 
            bg: 'bg-blue-50 dark:bg-blue-900/20', 
            border: 'border-blue-500', 
            text: 'text-blue-800 dark:text-blue-300',
            message: 'The difficulty has been moderate and stable.' 
        },
        Increasing: { 
            bg: 'bg-red-50 dark:bg-red-900/20', 
            border: 'border-red-500', 
            text: 'text-red-800 dark:text-red-300',
            message: 'There is a clear trend of increasing difficulty.' 
        },
        Unpredictable: { 
            bg: 'bg-yellow-50 dark:bg-yellow-900/20', 
            border: 'border-yellow-500', 
            text: 'text-yellow-800 dark:text-yellow-300',
            message: 'The difficulty level has been unpredictable.' 
        },
    };
    const info = trendInfo[trend as keyof typeof trendInfo] || { 
        bg: 'bg-gray-50 dark:bg-gray-800/20', 
        border: 'border-gray-500', 
        text: 'text-gray-800 dark:text-gray-300',
        message: 'The difficulty trend could not be determined.' 
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg mr-3">
                    <Gauge className="h-5 w-5 text-gray-600 dark:text-gray-300" />
                </div>
                Difficulty Trend Analysis
            </h3>
            <div className={`${info.bg} border border-l-4 ${info.border} ${info.text} p-5 rounded-xl flex items-center shadow-sm mb-6`}>
                <div className="flex flex-col">
                    <span className="text-[10px] font-bold uppercase tracking-widest opacity-70 mb-1">Predicted Difficulty</span>
                    <span className="font-black text-2xl tracking-tight">{trend}</span>
                </div>
                <div className="ml-8 border-l border-current pl-8 opacity-80">
                    <p className="text-sm font-medium">{info.message}</p>
                </div>
            </div>

            {history && history.length > 0 && (
                <div className="mt-6">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Historical Difficulty</h4>
                    <div className="flex items-center gap-4 overflow-x-auto pb-2 custom-scrollbar">
                        {history.map((h, idx) => (
                            <motion.div 
                                key={idx} 
                                className="flex flex-col items-center flex-shrink-0 group"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <motion.div 
                                    whileHover={{ scale: 1.1 }}
                                    className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold border-2 shadow-sm ${
                                        h.level === 'Easy' ? 'bg-green-50 dark:bg-green-900/30 border-green-500 text-green-700 dark:text-green-400' :
                                        h.level === 'Moderate' ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-500 text-blue-700 dark:text-blue-400' :
                                        h.level === 'Hard' ? 'bg-red-50 dark:bg-red-900/30 border-red-500 text-red-700 dark:text-red-400' :
                                        'bg-gray-50 dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                                    }`} title={h.level}>
                                    {h.level.charAt(0)}
                                </motion.div>
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400 mt-2">{h.year}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default React.memo(DifficultyIndicator);
