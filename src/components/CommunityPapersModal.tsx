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
        visibleIds.forEach(id => newSelection.delete(id));
      } else {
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
    <div 
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" 
      onClick={onClose}
    >
      <motion.div 
        className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden border border-slate-200 dark:border-slate-800 flex flex-col max-h-[85vh]" 
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/40">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">Community Papers</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select community exam papers for comparative prediction</p>
          </div>
          <button 
            type="button" 
            onClick={onClose} 
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-4 flex flex-col sm:flex-row items-center gap-2.5 border-b border-slate-200 dark:border-slate-800">
          <div className="relative grow w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by subject, board, year..."
              className="w-full h-9 pl-9 pr-3 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
            />
          </div>
          <button
            type="button"
            onClick={handleToggleSelectAll}
            disabled={filteredPapers.length === 0}
            className="w-full sm:w-auto h-9 px-3 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 transition-colors whitespace-nowrap text-slate-700 dark:text-slate-300"
          >
            {areAllVisibleSelected ? 'Deselect All' : 'Select All'}
          </button>
        </div>

        <div className="p-4 grow overflow-y-auto bg-slate-50/50 dark:bg-slate-950/30">
          {isLoading && <div className="h-48 flex items-center justify-center"><Loader /></div>}
          {error && <p className="text-center text-rose-500 text-xs p-4">{error}</p>}
          {!isLoading && !error && (
            <div className="space-y-2">
              {filteredPapers.length > 0 ? filteredPapers.map(paper => (
                <div 
                  key={paper.id} 
                  onClick={() => handleToggleSelection(paper.id)}
                  className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between ${
                    selectedPaperIds.has(paper.id) 
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40' 
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <input
                      type="checkbox"
                      checked={selectedPaperIds.has(paper.id)}
                      onChange={() => {}}
                      className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500 pointer-events-none"
                    />
                    <div className="truncate">
                      <p className="font-semibold text-xs text-slate-900 dark:text-slate-100 truncate">{paper.subject}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {paper.board} · {paper.academicYear} · {paper.fieldOfStudy}
                      </p>
                    </div>
                  </div>
                </div>
              )) : (
                <div className="text-center py-10 text-xs text-slate-500 dark:text-slate-400">
                  No community papers found.
                </div>
              )}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {selectedPaperIds.size} selected
          </span>
          <button
            type="button"
            onClick={handleConfirmSelection}
            disabled={selectedPaperIds.size === 0}
            className="h-9 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-lg disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
          >
            Use Selected Papers
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default React.memo(CommunityPapersModal);