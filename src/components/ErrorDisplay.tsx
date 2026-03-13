import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';

interface ErrorDisplayProps {
  message: string;
}

export const ErrorDisplay: React.FC<ErrorDisplayProps> = ({ message }) => {
  return (
    <motion.div 
        className="flex flex-col items-center justify-center h-full p-8 text-center bg-red-50 dark:bg-red-900/20 border-2 border-dashed border-red-200 dark:border-red-500/30 rounded-lg"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
    >
        <motion.div
            initial={{ rotate: -10 }}
            animate={{ rotate: 0 }}
            transition={{ type: "spring", stiffness: 300, damping: 10 }}
        >
            <AlertTriangle className="h-12 w-12 text-red-500 mb-4"/>
        </motion.div>
        <h3 className="text-xl font-semibold text-red-800 dark:text-red-300">An Error Occurred</h3>
        <p className="mt-2 text-red-700 dark:text-red-400 max-w-md">{message}</p>
    </motion.div>
  );
};