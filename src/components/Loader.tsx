import React from 'react';
import { BrainCircuit } from 'lucide-react';
import { motion } from 'framer-motion';

export const Loader: React.FC = () => {
  return (
    <motion.div 
        className="flex flex-col items-center justify-center h-full p-12 text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
    >
      <div className="relative mb-8">
        <motion.div 
            className="absolute inset-0 bg-blue-500/20 dark:bg-blue-400/20 rounded-full blur-xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
            className="relative bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        >
            <BrainCircuit className="h-12 w-12 text-blue-600 dark:text-blue-400" />
        </motion.div>
      </div>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-3">AI is analyzing...</h3>
      <p className="text-sm font-medium text-gray-500 dark:text-gray-400 max-w-sm leading-relaxed">
        Processing exam patterns and generating predictions. This might take a moment.
      </p>
    </motion.div>
  );
};