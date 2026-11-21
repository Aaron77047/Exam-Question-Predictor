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
  <div className="grid grid-cols-2 gap-2.5">
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpenCommunity}
      disabled={isLoading}
      className="flex items-center justify-center py-2.5 px-3 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/80 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl shadow-sm hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 hover:border-indigo-300 dark:hover:border-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 transition-all cursor-pointer"
    >
      <Users className="h-4 w-4 mr-2 text-indigo-500 dark:text-indigo-400" />
      Community Papers
    </motion.button>
    
    <motion.button
      type="button"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onOpenLibrary}
      disabled={isLoading}
      className="flex items-center justify-center py-2.5 px-3 bg-gray-50/80 dark:bg-gray-800/80 border border-gray-200 dark:border-gray-700/80 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl shadow-sm hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40 hover:border-indigo-300 dark:hover:border-indigo-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 disabled:opacity-50 transition-all cursor-pointer"
    >
      <Archive className="h-4 w-4 mr-2 text-indigo-500 dark:text-indigo-400" />
      My Library
    </motion.button>
  </div>
);

export default React.memo(PaperSelectionButtons);
