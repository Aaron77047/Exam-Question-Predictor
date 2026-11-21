import React, { useState } from 'react';
import { usePapers, useAppView } from '../contexts/AppContext';
import { FileText, Trash2, Archive, Calendar, X } from 'lucide-react';
import { DeleteModal } from './DeleteModal';
import type { AppPaper } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const PaperPreviewModal: React.FC<{ paper: AppPaper; onClose: () => void }> = ({ paper, onClose }) => (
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
          <h2 className="text-base font-bold text-slate-900 dark:text-white">{paper.subject}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{paper.fileName}</p>
        </div>
        <button 
          type="button" 
          onClick={onClose} 
          className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200/50 dark:hover:bg-slate-700 transition-colors"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-4 sm:p-6 overflow-y-auto grow bg-white dark:bg-slate-900">
        <pre className="whitespace-pre-wrap font-mono text-xs text-slate-700 dark:text-slate-300 leading-relaxed bg-slate-50 dark:bg-slate-800/40 p-4 rounded-lg border border-slate-200 dark:border-slate-800">
          {paper.content}
        </pre>
      </div>
      <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex justify-end">
        <button 
          type="button"
          onClick={onClose}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
        >
          Close Preview
        </button>
      </div>
    </motion.div>
  </div>
);

export const PapersPanel: React.FC = () => {
  const { papers, deletePaper } = usePapers();
  const { setActiveView } = useAppView();
  const [previewPaper, setPreviewPaper] = useState<AppPaper | null>(null);
  const [paperToDelete, setPaperToDelete] = useState<string | null>(null);

  const handleDeleteClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setPaperToDelete(id);
  };

  const confirmDelete = () => {
    if (paperToDelete) {
      deletePaper(paperToDelete);
      setPaperToDelete(null);
    }
  };

  if (papers.length === 0) {
    return (
      <section className="w-full p-8 flex flex-col items-center justify-center min-h-[460px] text-center">
        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-4 text-slate-400 dark:text-slate-500">
          <Archive className="h-8 w-8" />
        </div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">
          No Papers Saved in Library
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mb-6 leading-relaxed">
          Upload exam papers in the Analyze tab to save them here for quick reuse.
        </p>
        <button
          type="button"
          onClick={() => setActiveView('analysis')}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg text-xs transition-colors shadow-xs cursor-pointer"
        >
          Go to Analyze
        </button>
      </section>
    );
  }

  return (
    <section className="w-full p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-200 dark:border-slate-800">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
              My Library
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Cached examination papers available for analysis
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400 tabular-nums">
            {papers.length} {papers.length === 1 ? 'paper' : 'papers'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {papers.map((paper) => (
            <div 
              key={paper.id}
              className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start gap-2 mb-2">
                  <div className="p-2 bg-indigo-50 dark:bg-indigo-950/60 rounded-lg text-indigo-600 dark:text-indigo-400">
                    <FileText className="h-4 w-4" />
                  </div>
                  <button
                    type="button"
                    onClick={(e) => handleDeleteClick(paper.id, e)}
                    className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                    title="Delete paper"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1 truncate" title={paper.subject}>
                  {paper.subject}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 truncate">
                  {paper.fileName}
                </p>

                <div className="space-y-1.5 mb-4 text-xs">
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Board</span>
                    <span className="font-medium text-slate-900 dark:text-white">{paper.board || '—'}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Year</span>
                    <span className="font-medium text-slate-900 dark:text-white">{paper.academicYear || '—'}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 dark:text-slate-400">
                    <span>Field</span>
                    <span className="font-medium text-slate-900 dark:text-white">{paper.fieldOfStudy || '—'}</span>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-xs">
                <span className="text-slate-400 text-[11px] flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(paper.uploadDate).toLocaleDateString()}
                </span>
                <button 
                  type="button"
                  onClick={() => setPreviewPaper(paper)}
                  className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  Preview
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {previewPaper && (
          <PaperPreviewModal 
            paper={previewPaper} 
            onClose={() => setPreviewPaper(null)} 
          />
        )}
      </AnimatePresence>

      <DeleteModal
        isOpen={!!paperToDelete}
        onClose={() => setPaperToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete Paper"
        message="Are you sure you want to delete this paper from your library? This action cannot be undone."
      />
    </section>
  );
};

export default React.memo(PapersPanel);