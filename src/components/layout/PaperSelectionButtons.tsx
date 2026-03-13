import React from 'react';
import { Users, Archive } from 'lucide-react';
import { motion } from 'framer-motion';

interface PaperSelectionButtonsProps {
    onOpenCommunity: () => void;
    onOpenLibrary: () => void;
    isLoading: boolean;
}

export const PaperSelectionButtons: React.FC<PaperSelectionButtonsProps> = ({
    onOpenCommunity,
    onOpenLibrary,
    isLoading
}) => (
    <div className="flex flex-row items-center justify-between space-x-3">
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenCommunity}
            disabled={isLoading}
            className="flex-1 flex items-center justify-center py-2.5 px-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold rounded-xl shadow-sm hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500/50 dark:focus:ring-offset-gray-900 disabled:opacity-50 transition-colors"
        >
            <Users className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
            Community
        </motion.button>
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenLibrary}
            disabled={isLoading}
            className="flex-1 flex items-center justify-center py-2.5 px-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 text-sm font-semibold rounded-xl shadow-sm hover:bg-gray-100 dark:hover:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500/50 dark:focus:ring-offset-gray-900 disabled:opacity-50 transition-colors"
        >
            <Archive className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
            My Library
        </motion.button>
    </div>
);

export default React.memo(PaperSelectionButtons);
