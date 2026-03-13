import React, { useState } from 'react';
import { KeyTopic } from '../../types';
import { KeyTopicCard } from '../shared/AnalysisCards';
import { TrendingUp, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface KeyTopicsListProps {
    topics: KeyTopic[];
}

export const KeyTopicsList: React.FC<KeyTopicsListProps> = ({ topics }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-full flex justify-between items-center text-left group focus:outline-none"
                aria-expanded={isOpen}
                aria-controls="key-topics-content"
            >
                <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center tracking-tight">
                    <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg mr-3 transition-colors group-hover:bg-green-200 dark:group-hover:bg-green-800/50">
                        <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </div>
                    Key Topics
                </h3>
                <div className="p-2 rounded-full bg-gray-50 dark:bg-gray-700/50 group-hover:bg-gray-100 dark:group-hover:bg-gray-700 transition-colors">
                    <motion.div
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.3 }}
                    >
                        <ChevronDown className="h-5 w-5 text-gray-500 dark:text-gray-400" />
                    </motion.div>
                </div>
            </button>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        id="key-topics-content"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: 'easeInOut' }}
                        className="overflow-hidden"
                    >
                        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 mt-6">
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
