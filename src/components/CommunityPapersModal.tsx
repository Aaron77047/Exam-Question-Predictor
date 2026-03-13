import React, { useState, useEffect, useMemo } from 'react';
import type { CommunityPaper } from '../types';
import { getCommunityPapers } from '../services/communityPapersService';
import { Search, X } from 'lucide-react';
import { Loader } from './Loader';
import { motion, AnimatePresence } from 'framer-motion';

interface CommunityPapersModalProps {
  onClose: () => void;
  onSelect: (papers: CommunityPaper[]) => void;
}

export const CommunityPapersModal: React.FC<CommunityPapersModalProps> = ({ onClose, onSelect }) => {
  const [papers, setPapers] = useState<CommunityPaper[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPaperIds, setSelectedPaperIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const fetchPapers = async () => {
      try {
        setIsLoading(true);
        const communityPapers = await getCommunityPapers();
        setPapers(communityPapers);
      } catch (e) {
        setError('Failed to load community papers. Please try again later.');
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPapers();
  }, []);

  const filteredPapers = useMemo(() => {
    if (!searchTerm) return papers;
    const lowercasedFilter = searchTerm.toLowerCase();
    return papers.filter(
      (paper) =>
        paper.subject.toLowerCase().includes(lowercasedFilter) ||
        paper.board.toLowerCase().includes(lowercasedFilter) ||
        paper.academicYear.toLowerCase().includes(lowercasedFilter)
    );
  }, [papers, searchTerm]);

  const areAllVisibleSelected = useMemo(() =>
    filteredPapers.length > 0 && filteredPapers.every(p => selectedPaperIds.has(p.id)),
    [filteredPapers, selectedPaperIds]
  );

  const handleToggleSelection = (paperId: string) => {
    setSelectedPaperIds((prev) => {
      const newSelection = new Set(prev);
      if (newSelection.has(paperId)) {
        newSelection.delete(paperId);
      } else {
        newSelection.add(paperId);
      }
      return newSelection;
    });
  };

  const handleToggleSelectAll = () => {
    setSelectedPaperIds(prev => {
        const newSelection = new Set(prev);
        const visibleIds = filteredPapers.map(p => p.id);

        if (areAllVisibleSelected) {
            // Deselect all visible
            visibleIds.forEach(id => newSelection.delete(id));
        } else {
            // Select all visible
            visibleIds.forEach(id => newSelection.add(id));
        }
        return newSelection;
    });
  };

  const handleConfirmSelection = () => {
    const selectedPapers = papers.filter(p => selectedPaperIds.has(p.id));
    onSelect(selectedPapers);
  };
  
  return (
    <motion.div 
      className="fixed inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div 
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100 dark:border-gray-700 flex flex-col max-h-[90vh]" 
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.95, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.95, y: 20 }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
      >
        <div className="p-6 border-b border-gray-100 dark:border-gray-700/50 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">Select Community Papers</h2>
          <button onClick={onClose} className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-6 flex flex-col sm:flex-row items-center gap-4 border-b border-gray-100 dark:border-gray-700/50">
          <div className="relative flex-grow w-full">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by subject, board, year..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:ring-blue-400/50 dark:focus:border-blue-400 transition-all text-sm"
              />
          </div>
          <motion.button
            onClick={handleToggleSelectAll}
            disabled={filteredPapers.length === 0}
            className="w-full sm:w-auto py-2.5 px-5 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-sm font-semibold rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-200 dark:focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap shadow-sm"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            {areAllVisibleSelected ? 'Deselect All' : 'Select All'}
          </motion.button>
        </div>

        <div className="p-6 flex-grow overflow-y-auto custom-scrollbar bg-gray-50/30 dark:bg-gray-900/20">
          {isLoading && <div className="h-64 flex items-center justify-center"><Loader /></div>}
          {error && <p className="text-center text-red-500 dark:text-red-400 font-medium p-4 bg-red-50 dark:bg-red-900/20 rounded-xl">{error}</p>}
          {!isLoading && !error && (
            <motion.div 
              className="space-y-3"
              initial="hidden"
              animate="visible"
              variants={{
                hidden: { opacity: 0 },
                visible: {
                  opacity: 1,
                  transition: {
                    staggerChildren: 0.05
                  }
                }
              }}
            >
              <AnimatePresence>
                {filteredPapers.length > 0 ? filteredPapers.map(paper => (
                  <motion.div 
                    key={paper.id} 
                    onClick={() => handleToggleSelection(paper.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedPaperIds.has(paper.id) ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20' : 'border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm'}`}
                    variants={{
                      hidden: { opacity: 0, y: 10 },
                      visible: { opacity: 1, y: 0 }
                    }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                  >
                    <div className="flex items-center">
                      <div className={`flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors mr-4 ${selectedPaperIds.has(paper.id) ? 'bg-blue-500 border-blue-500' : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900'}`}>
                          {selectedPaperIds.has(paper.id) && (
                              <svg className="w-3.5 h-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                          )}
                      </div>
                      <div className="flex-grow">
                        <p className="font-semibold text-gray-900 dark:text-gray-100">{paper.subject}</p>
                        <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">
                          {paper.board} &middot; {paper.academicYear} &middot; {paper.fieldOfStudy}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )) : (
                  <motion.div 
                    className="text-center py-12"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                          <Search className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                      </div>
                      <p className="text-gray-500 dark:text-gray-400 font-medium">No papers found matching your search.</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
        
        <div className="p-6 border-t border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800 flex justify-between items-center rounded-b-2xl">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-3 py-1 rounded-full">
                {selectedPaperIds.size} selected
            </span>
            <motion.button
                onClick={handleConfirmSelection}
                disabled={selectedPaperIds.size === 0}
                className="py-2.5 px-6 bg-blue-600 text-white font-semibold rounded-xl shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 disabled:shadow-none disabled:cursor-not-allowed transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
            >
                Use Papers
            </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
};