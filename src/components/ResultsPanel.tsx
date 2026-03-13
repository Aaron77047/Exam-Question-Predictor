import React, { useRef, useState } from 'react';
import { useAnalysis } from '../hooks/useAnalysis';
import { Loader } from './Loader';
import { ErrorDisplay } from './ErrorDisplay';
import { BarChart, Sparkles, Download } from 'lucide-react';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import DifficultyIndicator from './results/DifficultyIndicator';
import KeyTopicsList from './results/KeyTopicsList';
import PredictedQuestionsList from './results/PredictedQuestionsList';
import { TopicHeatmap } from './results/TopicHeatmap';
import { QuestionPatternAnalysis } from './results/QuestionPatternAnalysis';
import { SyllabusCoverageDisplay } from './results/SyllabusCoverageDisplay';
import { StudyPlanDisplay } from './results/StudyPlanDisplay';
import { ExamBlueprintDisplay } from './results/ExamBlueprintDisplay';
import { motion } from 'framer-motion';

interface ResultsPanelProps {
  subject: string;
}

const EmptyState: React.FC = () => (
    <motion.div 
        className="text-center flex flex-col items-center justify-center h-full p-12 bg-white dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm m-4"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
    >
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-full mb-6 border border-blue-100 dark:border-blue-800/30">
            <Sparkles className="h-12 w-12 text-blue-500 dark:text-blue-400" />
        </div>
        <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 tracking-tight">Ready for Analysis</h3>
        <p className="mt-3 max-w-md text-gray-500 dark:text-gray-400 leading-relaxed">
            Fill in the subject and paste the content from past question papers on the left panel. The AI will provide a detailed breakdown and predict key areas to focus on.
        </p>
    </motion.div>
);

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ subject }) => {
  const { analysisResult: result, isLoading, error } = useAnalysis();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);

  const handleExportPDF = async () => {
    if (!result || !resultsRef.current) return;

    setIsExporting(true);
    
    try {
      const input = resultsRef.current;
      const bodyStyles = window.getComputedStyle(document.body);
      
      const canvas = await html2canvas(input, { 
        scale: 2, 
        useCORS: true, 
        backgroundColor: bodyStyles.backgroundColor,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const canvasWidth = canvas.width;
      const canvasHeight = canvas.height;
      const ratio = canvasWidth / canvasHeight;
      const imgHeight = pdfWidth / ratio;
      
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
        heightLeft -= pdfHeight;
      }
      
      const safeSubjectName = subject.replace(/[^a-z0-9]/gi, '_').toLowerCase();
      pdf.save(`${safeSubjectName || 'exam'}_analysis_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="w-full md:w-2/3 lg:w-3/4 p-4 md:p-8 md:h-[calc(100vh-68px)] overflow-y-auto custom-scrollbar bg-gray-50/50 dark:bg-gray-900/50">
        {isLoading && <Loader />}
        {error && <ErrorDisplay message={error} />}
        {!isLoading && !error && !result && <EmptyState />}
        {result && (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
              <div className="flex justify-end mb-6 sticky top-0 z-10 bg-gray-50/90 dark:bg-gray-900/90 backdrop-blur-sm py-2 px-4 -mx-4 -mt-4 mb-6 border-b border-gray-200/50 dark:border-gray-800/50">
                  <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={handleExportPDF}
                      disabled={isExporting}
                      className={`flex items-center justify-center py-2 px-5 text-sm font-semibold rounded-full shadow-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                        isExporting 
                        ? 'bg-gray-400 cursor-not-allowed text-white' 
                        : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-600 focus:ring-gray-400/50 dark:focus:ring-offset-gray-900'
                      }`}
                  >
                      {isExporting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Exporting...
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2 text-blue-500 dark:text-blue-400" />
                          Export as PDF
                        </>
                      )}
                  </motion.button>
              </div>
              <div ref={resultsRef} className="space-y-8 pb-12 max-w-5xl mx-auto">
                  <motion.div 
                      className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 shadow-sm border border-gray-100 dark:border-gray-700"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.1 }}
                  >
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center mb-4 tracking-tight">
                          <div className="bg-blue-100 dark:bg-blue-900/50 p-2 rounded-lg mr-3">
                              <BarChart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          Analysis Summary
                      </h3>
                      <p className="text-gray-700 dark:text-gray-300 leading-relaxed text-lg">
                          {result.summary}
                      </p>
                  </motion.div>

                  <DifficultyIndicator trend={result.difficultyTrend} history={result.difficultyHistory} />

                  <TopicHeatmap topics={result.keyTopics} />

                  <QuestionPatternAnalysis patterns={result.questionPatterns} />

                  <SyllabusCoverageDisplay coverage={result.syllabusCoverage} />

                  <KeyTopicsList topics={result.keyTopics} />

                  <PredictedQuestionsList questions={result.predictedQuestions} />

                  <StudyPlanDisplay plan={result.studyPlan} />

                  <ExamBlueprintDisplay blueprint={result.examBlueprint} />

              </div>
            </motion.div>
        )}
    </section>
  );
};

export default React.memo(ResultsPanel);
