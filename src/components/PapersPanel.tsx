import React, { useState } from 'react';
import { usePapers, useAppView } from '../contexts/AppContext';
import { FileText, Trash2, Archive, History, X } from 'lucide-react';
import { DeleteModal } from './DeleteModal';
import type { AppPaper } from '../types';
import { motion, AnimatePresence } from 'framer-motion';

const PaperPreviewModal: React.FC<{ paper: AppPaper; onClose: () => void }> = ({ paper, onClose }) => (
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
      initial={{ scale: 0.95, y: 20 }}
      animate={{ scale: 1, y: 0 }}
      exit={{ scale: 0.95, y: 20 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
    >
      <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center bg-gray-50/50 dark:bg-gray-800/30">
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">{paper.subject}</h2>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mt-1">{paper.fileName}</p>
        </div>
        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors">
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="p-8 overflow-y-auto flex-grow bg-white dark:bg-gray-900 custom-scrollbar">
        <pre className="whitespace-pre-wrap font-mono text-sm text-gray-700 dark:text-gray-300 leading-relaxed bg-gray-50 dark:bg-gray-800/50 p-6 rounded-xl border border-gray-100 dark:border-gray-700/50">
          {paper.content}
        </pre>
      </div>
      <div className="p-5 border-t border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/30 flex justify-end">
        <motion.button 
          onClick={onClose}
          className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-xl hover:bg-blue-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Close Preview
        </motion.button>
      </div>
    </motion.div>
  </motion.div>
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
      <section className="w-full p-4 md:p-8 flex flex-col items-center justify-center min-h-[60vh] text-center">
        <motion.div 
          className="bg-white dark:bg-gray-800 p-6 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 mb-6"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <Archive className="h-12 w-12 text-gray-400 dark:text-gray-500" />
        </motion.div>
        <motion.h3 
          className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight mb-3"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          No Papers Uploaded
        </motion.h3>
        <motion.p 
          className="text-sm text-gray-500 dark:text-gray-400 max-w-md mb-8 leading-relaxed"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          You haven't uploaded any exam papers yet. Upload papers in the Analyze tab to see them here.
        </motion.p>
        <motion.button
          onClick={() => setActiveView('analysis')}
          className="px-6 py-3 bg-blue-600 text-white font-semibold rounded-xl shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 transition-colors"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Go to Analyze
        </motion.button>
      </section>
    );
  }

  return (
    <section className="w-full p-4 md:p-8 lg:p-10 overflow-y-auto custom-scrollbar">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center tracking-tight">
            <div className="bg-blue-100 dark:bg-blue-900/50 p-2.5 rounded-xl mr-4">
                <Archive className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            My Uploaded Papers
          </h2>
          <span className="bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-800/30 px-4 py-1.5 rounded-full text-sm font-bold shadow-sm self-start sm:self-auto">
            {papers.length} {papers.length === 1 ? 'Paper' : 'Papers'}
          </span>
        </motion.div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.1
              }
            }
          }}
        >
          <AnimatePresence>
            {papers.map((paper) => (
              <motion.div 
                key={paper.id}
                className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-md hover:border-gray-200 dark:hover:border-gray-600 transition-all duration-200 group"
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 }
                }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                layout
              >
                <div className="p-6">
                  <div className="flex justify-between items-start mb-5">
                    <div className="p-2.5 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800/30 rounded-xl">
                      <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <button
                      onClick={(e) => handleDeleteClick(paper.id, e)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500/50"
                      title="Delete paper"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1.5 truncate tracking-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors" title={paper.subject}>
                    {paper.subject}
                  </h3>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-6 flex items-center">
                    <span className="truncate">{paper.fileName}</span>
                  </p>

                  <div className="space-y-3 mb-6 bg-gray-50/50 dark:bg-gray-900/20 p-4 rounded-xl border border-gray-100 dark:border-gray-700/50">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Board</span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">{paper.board || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Year</span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">{paper.academicYear || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Field</span>
                      <span className="font-semibold text-gray-700 dark:text-gray-300">{paper.fieldOfStudy || 'N/A'}</span>
                    </div>
                  </div>

                  <div className="pt-5 border-t border-gray-100 dark:border-gray-700/50 flex justify-between items-center">
                    <span className="text-[11px] font-medium text-gray-400 dark:text-gray-500 flex items-center">
                      <History className="h-3.5 w-3.5 mr-1.5" />
                      {new Date(paper.uploadDate).toLocaleDateString()}
                    </span>
                    <button 
                      onClick={() => setPreviewPaper(paper)}
                      className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors bg-blue-50 dark:bg-blue-900/20 px-3 py-1.5 rounded-lg"
                    >
                      View Content
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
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
        message="Are you sure you want to delete this paper? This action cannot be undone."
      />
    </section>
  );
};