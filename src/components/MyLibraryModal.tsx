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
    <div 
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4" 
      onClick={onClose}
    >
      <motion.div 
        className="bg-white dark:bg-slate-900 rounded-xl shadow-xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800" 
        onClick={(e) => e.stopPropagation()}
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.96, opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/40">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">My Saved Papers Library</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Select papers from your library to analyze</p>
          </div>
          <button 
            type="button"
            onClick={onClose} 
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-4 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 space-y-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search by subject, content, or board..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-9 pl-9 pr-3 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border border-slate-300 dark:border-slate-700 rounded-lg text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-500">Subject:</span>
              <select 
                value={filterSubject}
                onChange={(e) => setFilterSubject(e.target.value)}
                className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {subjects.map(s => <option key={s} value={s} className="bg-white dark:bg-slate-900">{s}</option>)}
              </select>
            </div>

            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              <span className="font-medium text-slate-500">Year:</span>
              <select 
                value={filterYear}
                onChange={(e) => setFilterYear(e.target.value)}
                className="bg-transparent text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {years.map(y => <option key={y} value={y} className="bg-white dark:bg-slate-900">{y}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="grow overflow-y-auto p-4 bg-slate-50/50 dark:bg-slate-950/30">
          {filteredPapers.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-xs text-slate-500 dark:text-slate-400">
              <FileText className="h-8 w-8 text-slate-300 dark:text-slate-600 mb-2" />
              <p>No papers match your filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredPapers.map((paper) => (
                <div 
                  key={paper.id}
                  onClick={() => toggleSelection(paper.id)}
                  className={`p-3.5 rounded-lg border cursor-pointer transition-colors ${
                    selectedIds.has(paper.id)
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h4 className="font-semibold text-xs text-slate-900 dark:text-white truncate">{paper.subject}</h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{paper.board}</p>
                    </div>
                    <div className={`shrink-0 w-4 h-4 rounded border flex items-center justify-center ${
                      selectedIds.has(paper.id) ? 'bg-indigo-600 border-indigo-600 text-white' : 'border-slate-300 dark:border-slate-600'
                    }`}>
                      {selectedIds.has(paper.id) && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                  
                  <div className="mt-2.5 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span>{paper.academicYear}</span>
                    <span>·</span>
                    <span className="truncate">{paper.fieldOfStudy}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex justify-between items-center">
          <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {selectedIds.size} selected
          </span>
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button 
              type="button"
              onClick={handleConfirm}
              disabled={selectedIds.size === 0}
              className="px-4 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-xs cursor-pointer"
            >
              Add to Analysis
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default React.memo(MyLibraryModal);
