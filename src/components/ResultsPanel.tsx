import React, { useRef, useState, useMemo } from 'react';
import { useAnalysis } from '../hooks/useAnalysis';
import { Loader } from './Loader';
import { ErrorDisplay } from './ErrorDisplay';
import { 
  Sparkles, Download, Target, Flame, Compass, 
  BarChart3, CheckCircle2, ChevronRight
} from 'lucide-react';
import DifficultyIndicator from './results/DifficultyIndicator';
import KeyTopicsList from './results/KeyTopicsList';
import PredictedQuestionsList from './results/PredictedQuestionsList';
import { TopicHeatmap } from './results/TopicHeatmap';
import { QuestionPatternAnalysis } from './results/QuestionPatternAnalysis';
import { SyllabusCoverageDisplay } from './results/SyllabusCoverageDisplay';
import { StudyPlanDisplay } from './results/StudyPlanDisplay';
import { ExamBlueprintDisplay } from './results/ExamBlueprintDisplay';
import { TopicFrequencyChart, TrendLineChart, PredictionProbabilityChart } from './charts';

interface ResultsPanelProps {
  subject: string;
}

const EmptyState: React.FC = () => (
  <div className="flex flex-col items-center justify-center min-h-[460px] p-8 md:p-12 text-center rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 m-4">
    <div className="p-4 bg-indigo-50 dark:bg-indigo-950/50 rounded-2xl mb-4 border border-indigo-100 dark:border-indigo-900/50 text-indigo-600 dark:text-indigo-400">
      <Sparkles className="h-8 w-8" />
    </div>
    <h3 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">
      Ready for Analysis
    </h3>
    <p className="mt-2 max-w-md text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
      Provide exam course parameters and past question papers in the left panel to generate recurrence forecasts, predictive questions, and preparation blueprints.
    </p>
    <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-slate-500 dark:text-slate-400">
      <span className="flex items-center gap-1.5">
        <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Topic Recurrence
      </span>
      <span>·</span>
      <span className="flex items-center gap-1.5">
        <CheckCircle2 className="w-4 h-4 text-indigo-500" /> Historical Probabilities
      </span>
      <span>·</span>
      <span className="flex items-center gap-1.5">
        <CheckCircle2 className="w-4 h-4 text-amber-500" /> Revision Roadmap
      </span>
    </div>
  </div>
);

export const ResultsPanel: React.FC<ResultsPanelProps> = ({ subject }) => {
  const { analysisResult: result, isLoading, error } = useAnalysis();
  const resultsRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [selectedConfidenceFilter, setSelectedConfidenceFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  const filteredQuestions = useMemo(() => {
    if (!result?.predictedQuestions) return [];
    if (selectedConfidenceFilter === 'All') return result.predictedQuestions;
    return result.predictedQuestions.filter(q => q.confidence === selectedConfidenceFilter);
  }, [result?.predictedQuestions, selectedConfidenceFilter]);

  const kpis = useMemo(() => {
    if (!result) return null;
    const highConf = result.predictedQuestions.filter(q => q.confidence === 'High').length;
    const avgProb = result.predictedQuestions.length > 0
      ? Math.round(result.predictedQuestions.reduce((acc, q) => acc + (q.probability || 0), 0) / result.predictedQuestions.length)
      : 0;
    const dominantTopic = result.keyTopics.length > 0
      ? result.keyTopics.reduce((prev, curr) => (curr.frequency > prev.frequency ? curr : prev)).topic
      : 'N/A';

    return {
      highConf,
      avgProb,
      dominantTopic,
      totalTopics: result.keyTopics.length,
      difficulty: result.difficultyTrend || 'Moderate'
    };
  }, [result]);

  const handleExportPDF = async () => {
    if (!result || !resultsRef.current || isExporting) return;

    setIsExporting(true);
    try {
      const [{ jsPDF }, { default: html2canvas }] = await Promise.all([
        import('jspdf'),
        import('html2canvas'),
      ]);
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
      pdf.save(`${safeSubjectName || 'exam'}_prediction_analytics_${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (err) {
      console.error('PDF Export failed:', err);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <section className="w-full flex-grow p-4 md:p-6 md:h-[calc(100vh-64px)] overflow-y-auto bg-slate-50/50 dark:bg-slate-950/50 transition-colors">
      {isLoading && <Loader />}
      {error && <ErrorDisplay message={error} />}
      {!isLoading && !error && !result && <EmptyState />}
      
      {result && (
        <div className="space-y-6 max-w-6xl mx-auto pb-16">
          {/* Top Sticky Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 sticky top-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div>
              <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>Course Prediction Report</span>
                <span>·</span>
                <span className="font-semibold text-indigo-600 dark:text-indigo-400">AI Intelligence</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                {subject || 'Examination Analytics'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleExportPDF}
                disabled={isExporting}
                className={`flex items-center justify-center h-9 px-3.5 text-xs font-semibold rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
                  isExporting 
                    ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {isExporting ? (
                  <>
                    <div className="animate-spin rounded-full h-3.5 w-3.5 border-2 border-white/30 border-t-white mr-2" />
                    Generating PDF...
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5 mr-1.5" />
                    Export PDF Report
                  </>
                )}
              </button>
            </div>
          </div>

          <div ref={resultsRef} className="space-y-6">
            
            {/* KPI Metrics Strip */}
            {kpis && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>High Confidence</span>
                    <Target className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {kpis.highConf} <span className="text-xs font-normal text-slate-400">questions</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Mean Probability</span>
                    <BarChart3 className="w-4 h-4 text-indigo-500" />
                  </div>
                  <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {kpis.avgProb}%
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Key Topics</span>
                    <Compass className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
                    {kpis.totalTopics}
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 mb-1">
                    <span>Difficulty Trend</span>
                    <Flame className="w-4 h-4 text-amber-500" />
                  </div>
                  <div className="text-xl font-bold text-slate-900 dark:text-white truncate">
                    {kpis.difficulty}
                  </div>
                </div>
              </div>
            )}

            {/* Executive Summary Card */}
            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Executive Analysis Summary
                </h3>
              </div>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm">
                {result.summary}
              </p>
            </div>

            {/* Difficulty Breakdown */}
            <DifficultyIndicator trend={result.difficultyTrend} history={result.difficultyHistory} />

            {/* Data Visualization Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
                <TopicFrequencyChart topics={result.keyTopics} />
              </div>
              <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
                <TrendLineChart topics={result.keyTopics} />
              </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl p-5 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs">
              <PredictionProbabilityChart questions={result.predictedQuestions} />
            </div>

            {/* Predicted Questions Section with Confidence Filters */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Predicted Examination Questions
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Questions ranked by probability and historical recurrence
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
                  {(['All', 'High', 'Medium', 'Low'] as const).map(conf => (
                    <button
                      key={conf}
                      type="button"
                      onClick={() => setSelectedConfidenceFilter(conf)}
                      className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                        selectedConfidenceFilter === conf
                          ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {conf}
                    </button>
                  ))}
                </div>
              </div>

              <PredictedQuestionsList questions={filteredQuestions} />
            </div>

            {/* Key Topics List */}
            <KeyTopicsList topics={result.keyTopics} />

            {/* Topic Heatmap & Question Pattern Analysis */}
            <TopicHeatmap topics={result.keyTopics} />
            <QuestionPatternAnalysis patterns={result.questionPatterns} />
            <SyllabusCoverageDisplay coverage={result.syllabusCoverage} />

            {/* Study Plan & Blueprint */}
            <StudyPlanDisplay plan={result.studyPlan} />
            <ExamBlueprintDisplay blueprint={result.examBlueprint} />

          </div>
        </div>
      )}
    </section>
  );
};

export default React.memo(ResultsPanel);
