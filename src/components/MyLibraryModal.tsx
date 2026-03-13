
import React, { useState, useMemo } from 'react';
import { X, Search, Filter, FileText, Calendar, BookOpen, Check } from 'lucide-react';
import { usePapers } from '../contexts/AppContext';
import type { AppPaper } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

interface MyLibraryModalProps {
  onClose: () => void;
  onSelect: (papers: AppPaper[]) => void;
}

export const MyLibraryModal: React.FC<MyLibraryModalProps> = ({ onClose, onSelect }) => {
  const { papers } = usePapers();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [filterSubject, setFilterSubject] = useState<string>('All');
  const [filterYear, setFilterYear] = useState<string>('All');

  const subjects = useMemo(() => ['All', ...Array.from(new Set(papers.map(p => p.subject)))], [papers]);
  const years = useMemo(() => ['All', ...Array.from(new Set(papers.map(p => p.academicYear)))], [papers]);

  const filteredPapers = useMemo(() => {
    return papers.filter(paper => {
      const matchesSearch = 
        paper.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
        paper.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        paper.board.toLowerCase().includes(searchTerm.toLowerCase());
      
      const matchesSubject = filterSubject === 'All' || paper.subject === filterSubject;
      const matchesYear = filterYear === 'All' || paper.academicYear === filterYear;

      return matchesSearch && matchesSubject && matchesYear;
    });
  }, [papers, searchTerm, filterSubject, filterYear]);

  const toggleSelection = (id: string) => {
    const newSelection = new Set(selectedIds);
    if (newSelection.has(id)) {
      newSelection.delete(id);
    } else {
      newSelection.add(id);
    }
    setSelectedIds(newSelection);
  };

  const handleConfirm = () => {
    const selectedPapers = papers.filter(p => selectedIds.has(p.id));
    onSelect(selectedPapers);
  };

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 bg-gray-900/40 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" 
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div 
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-gray-100 dark:border-gray-700" 
          onClick={(e) => e.stopPropagation()}
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
        >
          <div className="p-6 border-b border-gray-100 dark:border-gray-700/50 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
            <div>
              <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">My Library</h2>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-0.5">Select papers from your library to analyze</p>
            </div>
            <motion.button 
              whileHover={{ scale: 1.1, rotate: 90 }}
              whileTap={{ scale: 0.9 }}
              onClick={onClose} 
              className="p-2 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
            >
              <X className="h-5 w-5" />
            </motion.button>
          </div>

          <div className="p-6 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700/50 space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                  <Search className="h-4 w-4 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search by subject, content, or topic..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:ring-blue-400/50 dark:focus:border-blue-400 transition-all text-sm"
              />
            </div>

            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                <Filter className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Subject:</span>
                <select 
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="text-sm bg-transparent border-none focus:ring-0 text-gray-900 dark:text-gray-100 font-medium py-0 pl-1 pr-6 cursor-pointer"
                >
                  {subjects.map(s => <option key={s} value={s} className="bg-white dark:bg-gray-800">{s}</option>)}
                </select>
              </div>

              <div className="flex items-center space-x-2 bg-gray-50 dark:bg-gray-900/50 px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700">
                <Calendar className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">Year:</span>
                <select 
                  value={filterYear}
                  onChange={(e) => setFilterYear(e.target.value)}
                  className="text-sm bg-transparent border-none focus:ring-0 text-gray-900 dark:text-gray-100 font-medium py-0 pl-1 pr-6 cursor-pointer"
                >
                  {years.map(y => <option key={y} value={y} className="bg-white dark:bg-gray-800">{y}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="flex-grow overflow-y-auto p-6 bg-gray-50/30 dark:bg-gray-900/20 custom-scrollbar">
            {filteredPapers.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-center justify-center py-16 text-center"
              >
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 mb-4">
                    <FileText className="h-8 w-8 text-gray-400 dark:text-gray-500" />
                </div>
                <p className="text-gray-500 dark:text-gray-400 font-medium">No papers found matching your criteria.</p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {filteredPapers.map((paper, index) => (
                    <motion.div 
                      key={paper.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={{ y: -2 }}
                      onClick={() => toggleSelection(paper.id)}
                      className={`p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                        selectedIds.has(paper.id)
                          ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-900/20 shadow-sm'
                          : 'border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800 hover:border-blue-300 dark:hover:border-blue-700 hover:shadow-sm'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2.5 rounded-xl transition-colors ${selectedIds.has(paper.id) ? 'bg-blue-500 text-white shadow-sm' : 'bg-gray-50 dark:bg-gray-900/50 text-gray-500 dark:text-gray-400 border border-gray-100 dark:border-gray-700'}`}>
                            <FileText className="h-5 w-5" />
                          </div>
                          <div>
                            <h4 className="font-bold text-gray-900 dark:text-gray-100 tracking-tight">{paper.subject}</h4>
                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mt-0.5">{paper.board}</p>
                          </div>
                        </div>
                        <div className={`flex-shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${selectedIds.has(paper.id) ? 'bg-blue-500 border-blue-500' : 'border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900'}`}>
                            {selectedIds.has(paper.id) && (
                                <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                            )}
                        </div>
                      </div>
                      
                      <div className="mt-5 flex items-center space-x-4 text-xs font-medium text-gray-500 dark:text-gray-400">
                        <span className="flex items-center bg-gray-50 dark:bg-gray-900/50 px-2 py-1 rounded-md border border-gray-100 dark:border-gray-700/50"><Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-400" /> {paper.academicYear}</span>
                        <span className="flex items-center bg-gray-50 dark:bg-gray-900/50 px-2 py-1 rounded-md border border-gray-100 dark:border-gray-700/50"><BookOpen className="h-3.5 w-3.5 mr-1.5 text-gray-400" /> {paper.fieldOfStudy}</span>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-100 dark:border-gray-700/50 bg-white dark:bg-gray-800 flex justify-between items-center rounded-b-2xl">
            <span className="text-sm font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700/50 px-3 py-1 rounded-full">
              {selectedIds.size} selected
            </span>
            <div className="flex space-x-3">
              <motion.button 
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="px-5 py-2.5 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-xl transition-all"
              >
                Cancel
              </motion.button>
              <motion.button 
                whileHover={selectedIds.size > 0 ? { scale: 1.02 } : {}}
                whileTap={selectedIds.size > 0 ? { scale: 0.98 } : {}}
                onClick={handleConfirm}
                disabled={selectedIds.size === 0}
                className="px-6 py-2.5 text-sm font-semibold bg-blue-600 text-white rounded-xl shadow-sm hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                Add to Analysis
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};
