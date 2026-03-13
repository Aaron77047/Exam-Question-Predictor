import React, { useState, useEffect } from 'react';
import type { HistoryEntry } from '../types';
import { useAnalysis } from '../contexts/AppContext';
import { PredictedQuestionCard, KeyTopicCard } from './shared/AnalysisCards';
import { BarChart, Lightbulb, TrendingUp, Trash2, History, Gauge } from 'lucide-react';
import { DeleteModal } from './DeleteModal';
import { TopicHeatmap } from './results/TopicHeatmap';
import { QuestionPatternAnalysis } from './results/QuestionPatternAnalysis';
import { SyllabusCoverageDisplay } from './results/SyllabusCoverageDisplay';
import { StudyPlanDisplay } from './results/StudyPlanDisplay';
import { ExamBlueprintDisplay } from './results/ExamBlueprintDisplay';
import DifficultyIndicator from './results/DifficultyIndicator';
import { motion, AnimatePresence } from 'framer-motion';

interface HistoryPanelProps {}

const EmptyHistoryState: React.FC = () => (
    <motion.div 
        className="text-center flex flex-col items-center justify-center h-full p-12 bg-gray-50/50 dark:bg-gray-800/30 rounded-2xl border-2 border-dashed border-gray-200 dark:border-gray-700/50"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
    >
        <div className="bg-white dark:bg-gray-800 p-4 rounded-full shadow-sm border border-gray-100 dark:border-gray-700 mb-6">
            <History className="h-10 w-10 text-gray-400 dark:text-gray-500" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 dark:text-white tracking-tight">No History Yet</h3>
        <p className="mt-3 max-w-sm text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
            Your past analysis results will appear here once you run a prediction.
        </p>
    </motion.div>
);

export const HistoryPanel: React.FC<HistoryPanelProps> = () => {
  const { 
    history, 
    setHistory, 
    isHistoryLoading, 
    selectedHistoryEntry, 
    setSelectedHistoryEntry 
  } = useAnalysis();
  const [entryToDelete, setEntryToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedHistoryEntry && history.length > 0) {
      setSelectedHistoryEntry(history[0]);
    }
  }, [history, selectedHistoryEntry, setSelectedHistoryEntry]);

  const handleDeleteClick = (e: React.MouseEvent, entryId: string) => {
    e.stopPropagation();
    setEntryToDelete(entryId);
  };

  const confirmDelete = () => {
    if (!entryToDelete) return;
    
    const updatedHistory = history.filter(entry => entry.id !== entryToDelete);
    setHistory(updatedHistory);
    localStorage.setItem('analysisHistory', JSON.stringify(updatedHistory));
    
    if (selectedHistoryEntry?.id === entryToDelete) {
        setSelectedHistoryEntry(updatedHistory[0] || null);
    }
    setEntryToDelete(null);
  };

  if (isHistoryLoading) {
    return (
      <div className="flex items-center justify-center w-full h-[calc(100vh-68px)]">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
          <p className="text-gray-500 dark:text-gray-400 font-medium">Loading history...</p>
        </div>
      </div>
    );
  }

  if (history.length === 0) {
      return (
        <section className="w-full p-4 md:p-6 md:h-[calc(100vh-68px)] overflow-y-auto">
            <EmptyHistoryState />
        </section>
    );
  }

  return (
    <div className="flex flex-col md:flex-row w-full md:h-[calc(100vh-68px)] bg-gray-50/30 dark:bg-gray-900/10">
      <aside className="w-full md:w-1/3 lg:w-1/4 p-4 md:p-6 bg-white dark:bg-gray-800 overflow-y-auto border-r border-gray-100 dark:border-gray-700/50 custom-scrollbar flex flex-col">
        <div className="flex items-center justify-between mb-6">
            <h2 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">Saved Analyses</h2>
            <button 
                onClick={() => {
                    setHistory([]);
                    localStorage.removeItem('analysisHistory');
                    setSelectedHistoryEntry(null);
                }}
                className="text-xs font-bold text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 uppercase tracking-wider transition-colors"
            >
                Clear History
            </button>
        </div>
        <ul className="space-y-3 flex-grow">
          <AnimatePresence>
            {history.map(entry => (
              <motion.li 
                key={entry.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedHistoryEntry(entry)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedHistoryEntry(entry);
                    }
                  }}
                  className={`w-full text-left p-4 rounded-xl group transition-all duration-200 flex justify-between items-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500/50 border ${selectedHistoryEntry?.id === entry.id ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800/50 shadow-sm' : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm'}`}
                >
                  <div className="flex-1 min-w-0 pr-4">
                    <h3 className={`font-bold text-sm truncate ${selectedHistoryEntry?.id === entry.id ? 'text-blue-700 dark:text-blue-400' : 'text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors'}`}>
                      {entry.inputs.subject || 'Untitled Analysis'}
                    </h3>
                    <p className="text-[11px] font-medium text-gray-500 dark:text-gray-400 mt-1">
                      {new Date(entry.timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <button
                      onClick={(e) => handleDeleteClick(e, entry.id)}
                      className="p-2 rounded-lg text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/30 dark:hover:text-red-400 transition-all focus:opacity-100 active:scale-95"
                      aria-label="Delete entry"
                  >
                      <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </aside>
      <section className="w-full md:w-2/3 lg:w-3/4 p-4 md:p-8 lg:p-10 overflow-y-auto custom-scrollbar">
        <AnimatePresence mode="wait">
          {selectedHistoryEntry ? (
              <motion.div 
                  key={selectedHistoryEntry.id}
                  className="space-y-10 max-w-5xl mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
              >
                  <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700">
                      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                          <div>
                              <h3 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white tracking-tight mb-2">{selectedHistoryEntry.inputs.subject}</h3>
                              <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                  Analyzed on {new Date(selectedHistoryEntry.timestamp).toLocaleString()}
                              </p>
                          </div>
                          <div className="flex items-center space-x-2">
                              <span className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm">
                                  {selectedHistoryEntry.inputs.board || 'N/A'}
                              </span>
                              <span className="px-3 py-1.5 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs font-bold rounded-lg border border-gray-200 dark:border-gray-600 shadow-sm">
                                  {selectedHistoryEntry.inputs.academicYear || 'N/A'}
                              </span>
                          </div>
                      </div>
                      
                      {selectedHistoryEntry.inputs.fieldOfStudy && (
                          <div className="mb-6">
                              <span className="inline-flex items-center px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-700 dark:text-indigo-400 text-xs font-bold rounded-lg border border-indigo-100 dark:border-indigo-800/30 shadow-sm">
                                  {selectedHistoryEntry.inputs.fieldOfStudy}
                              </span>
                          </div>
                      )}
                      
                      <div className="pt-6 border-t border-gray-100 dark:border-gray-700/50">
                          <h3 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-4 flex items-center">
                              <BarChart className="h-4 w-4 mr-2" />
                              Analysis Summary
                          </h3>
                          <p className="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                              {selectedHistoryEntry.result.summary}
                          </p>
                      </div>
                  </div>
   
                  <DifficultyIndicator trend={selectedHistoryEntry.result.difficultyTrend} history={selectedHistoryEntry.result.difficultyHistory} />

                  <TopicHeatmap topics={selectedHistoryEntry.result.keyTopics} />

                  <QuestionPatternAnalysis patterns={selectedHistoryEntry.result.questionPatterns} />

                  <SyllabusCoverageDisplay coverage={selectedHistoryEntry.result.syllabusCoverage} />

                  <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                          <div className="bg-green-100 dark:bg-green-900/50 p-2 rounded-lg mr-3">
                              <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
                          </div>
                          Key Topics
                      </h3>
                      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-5">
                          {selectedHistoryEntry.result.keyTopics.map((item, index) => (
                              <KeyTopicCard key={index} item={item} />
                          ))}
                      </div>
                  </div>
   
                  <div>
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-6 tracking-tight">
                          <div className="bg-yellow-100 dark:bg-yellow-900/50 p-2 rounded-lg mr-3">
                              <Lightbulb className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                          </div>
                          Predicted Questions
                      </h3>
                      <div className="space-y-5">
                          {selectedHistoryEntry.result.predictedQuestions.map((item, index) => (
                              <PredictedQuestionCard key={index} item={item} />
                          ))}
                      </div>
                  </div>

                  <StudyPlanDisplay plan={selectedHistoryEntry.result.studyPlan} />

                  <ExamBlueprintDisplay blueprint={selectedHistoryEntry.result.examBlueprint} />
              </motion.div>
          ) : (
              <motion.div 
                  key="empty"
                  className="text-center flex flex-col items-center justify-center h-full"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
              >
                  <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Select an analysis</h3>
                  <p className="mt-2 text-gray-500 dark:text-gray-400">Choose an item from the left to see the details.</p>
              </motion.div>
          )}
        </AnimatePresence>
      </section>
      <DeleteModal
        isOpen={!!entryToDelete}
        onClose={() => setEntryToDelete(null)}
        onConfirm={confirmDelete}
        title="Delete History Entry"
        message="Are you sure you want to delete this analysis from your history? This action cannot be undone."
      />
    </div>
  );
};