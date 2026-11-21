import React, { useState, useEffect, useCallback } from 'react';
import { 
  BookOpen, Building2, Calendar, GraduationCap, FileText, X, 
  Sparkles, AlignLeft, UploadCloud, 
  CheckCircle2, AlertCircle, Trash2, RotateCcw, FileSpreadsheet, ShieldCheck,
  SlidersHorizontal, ChevronDown
} from 'lucide-react';
import { CommunityPapersModal } from './CommunityPapersModal';
import { MyLibraryModal } from './MyLibraryModal';
import type { CommunityPaper, AppPaper } from '../types';
import { usePapers } from '../hooks/usePapers';
import { readFileContent, getCachedFileContent } from '../utils/fileReader';
import InputField from './shared/InputField';
import FileUploader from './layout/FileUploader';
import PaperSelectionButtons from './layout/PaperSelectionButtons';
import { motion, AnimatePresence } from 'framer-motion';

interface InputPanelProps {
  subject: string; setSubject: (value: string) => void;
  board: string; setBoard: (value: string) => void;
  academicYear: string; setAcademicYear: (value: string) => void;
  fieldOfStudy: string; setFieldOfStudy: (value: string) => void;
  analysisFocus: string; setAnalysisFocus: (value: string) => void;
  questionPapers: string; setQuestionPapers: (value: string) => void;
  isAnonymousUpload: boolean; setIsAnonymousUpload: (value: boolean) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  formError: string | null;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  subject, setSubject, board, setBoard, academicYear, setAcademicYear, fieldOfStudy, setFieldOfStudy,
  analysisFocus, setAnalysisFocus,
  questionPapers, setQuestionPapers, isAnonymousUpload, setIsAnonymousUpload,
  onAnalyze, isLoading, formError,
}) => {
  const [inputMode, setInputMode] = useState<'upload' | 'manual'>('upload');
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [selectedCommunityPapers, setSelectedCommunityPapers] = useState<CommunityPaper[]>([]);
  const [selectedLibraryPapers, setSelectedLibraryPapers] = useState<AppPaper[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isCommunityModalOpen, setIsCommunityModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);

  const { addPaper } = usePapers();

  // Process uploaded files only when in 'upload' mode
  useEffect(() => {
    if (inputMode !== 'upload') return;

    let cancelled = false;

    const processPapers = async () => {
      let allContent = '';
      const newErrors: Record<string, string> = {};

      if (uploadedFiles.length > 0) {
        const fileProcessingPromises = uploadedFiles.map(async (file) => {
          try {
            const content = await readFileContent(file);
            return { name: file.name, content };
          } catch (error: unknown) {
            const message =
              error instanceof Error && error.message ? error.message : 'Failed to read file';
            newErrors[file.name] = message;
            return { name: file.name, content: null };
          }
        });

        const results = await Promise.all(fileProcessingPromises);
        const successfulContents = results
          .filter((r): r is { name: string; content: string } => r.content !== null)
          .map((r) => r.content);

        allContent = successfulContents.join('\n\n--- End of Paper ---\n\n');
      } else if (selectedCommunityPapers.length > 0) {
        allContent = selectedCommunityPapers
          .map((p) => p.content)
          .join('\n\n--- End of Paper ---\n\n');
      } else if (selectedLibraryPapers.length > 0) {
        allContent = selectedLibraryPapers
          .map((p) => p.content)
          .join('\n\n--- End of Paper ---\n\n');
      }

      if (!cancelled) {
        setFileErrors(newErrors);
        setQuestionPapers(allContent);
      }
    };

    if (
      uploadedFiles.length > 0 ||
      selectedCommunityPapers.length > 0 ||
      selectedLibraryPapers.length > 0
    ) {
      void processPapers();
    } else {
      setFileErrors({});
      setQuestionPapers('');
    }

    return () => {
      cancelled = true;
    };
  }, [uploadedFiles, selectedCommunityPapers, selectedLibraryPapers, inputMode, setQuestionPapers]);

  const handleClearAll = () => {
    setSubject('');
    setBoard('');
    setAcademicYear('');
    setFieldOfStudy('');
    setQuestionPapers('');
    setUploadedFiles([]);
    setSelectedCommunityPapers([]);
    setSelectedLibraryPapers([]);
    setFileErrors({});
  };

  const handleSelectCommunityPapers = (papers: CommunityPaper[]) => {
    setSelectedCommunityPapers(papers);
    setSelectedLibraryPapers([]);
    setUploadedFiles([]);
    setFileErrors({});
    setIsCommunityModalOpen(false);
    setInputMode('upload');

    if (papers.length > 0) {
      const firstPaper = papers[0];
      setSubject(firstPaper.subject);
      setBoard(firstPaper.board);
      setAcademicYear(firstPaper.academicYear);
      setFieldOfStudy(firstPaper.fieldOfStudy);
    }
  };

  const handleSelectLibraryPapers = (papers: AppPaper[]) => {
    setSelectedLibraryPapers(papers);
    setSelectedCommunityPapers([]);
    setUploadedFiles([]);
    setFileErrors({});
    setIsLibraryModalOpen(false);
    setInputMode('upload');

    if (papers.length > 0) {
      const firstPaper = papers[0];
      setSubject(firstPaper.subject);
      setBoard(firstPaper.board);
      setAcademicYear(firstPaper.academicYear);
      setFieldOfStudy(firstPaper.fieldOfStudy);
    }
  };

  const addFiles = useCallback((files: FileList) => {
    const MAX_FILES = 10;
    const newFiles = Array.from(files);
    setSelectedCommunityPapers([]);
    setSelectedLibraryPapers([]);
    setFileErrors({});
    setInputMode('upload');
    setUploadedFiles((prevFiles) => {
      const existingFileNames = new Set(prevFiles.map((f) => f.name));
      const uniqueNewFiles = newFiles.filter((f) => !existingFileNames.has(f.name));
      return [...prevFiles, ...uniqueNewFiles].slice(0, MAX_FILES);
    });
  }, []);

  const removeFile = (fileName: string) => {
    setUploadedFiles(prevFiles => prevFiles.filter(f => f.name !== fileName));
    setFileErrors(prevErrors => {
      const newErrors = { ...prevErrors };
      delete newErrors[fileName];
      return newErrors;
    });
  };

  const removeCommunityPaper = (paperId: string) => {
    setSelectedCommunityPapers(prevPapers => prevPapers.filter(p => p.id !== paperId));
  };

  const removeLibraryPaper = (paperId: string) => {
    setSelectedLibraryPapers(prevPapers => prevPapers.filter(p => p.id !== paperId));
  };
  
  const handleDragEvents = (e: React.DragEvent<HTMLElement>, isEntering: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(isEntering);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };
  
  const formatBytes = (bytes: number, decimals = 1) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const isSubjectValid = subject.trim().length > 0;
  const isPapersValid = questionPapers.trim().length > 0;
  const isFormValid = isSubjectValid && isPapersValid;

  const subjectError = !isSubjectValid && subject.length > 0 ? 'Subject name is required' : undefined;
  const papersError = !isPapersValid && questionPapers.length > 0
    ? (inputMode === 'upload' 
        ? 'Please upload past exam files or paste question text.' 
        : 'Please paste question text.') 
    : undefined;

  const handleAnalyzeClick = () => {
    if (!isFormValid || isLoading) return;

    if (inputMode === 'upload' && uploadedFiles.length > 0) {
      for (const file of uploadedFiles) {
        if (!fileErrors[file.name]) {
          const cached = getCachedFileContent(file);
          if (cached !== undefined) {
            addPaper({
              subject,
              board,
              academicYear,
              fieldOfStudy,
              content: cached,
              fileName: file.name,
            });
          } else {
            readFileContent(file)
              .then((content) => {
                addPaper({
                  subject,
                  board,
                  academicYear,
                  fieldOfStudy,
                  content,
                  fileName: file.name,
                });
              })
              .catch((err) => {
                console.error('Failed to cache paper', err);
              });
          }
        }
      }
    }
    onAnalyze();
  };

  const charCount = questionPapers.length;
  const lineCount = questionPapers ? questionPapers.split('\n').length : 0;

  return (
    <>
      <aside className="w-full md:w-[420px] lg:w-[460px] p-4 sm:p-6 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 md:h-[calc(100vh-64px)] md:sticky md:top-[64px] overflow-y-auto shrink-0 transition-colors">
        <div className="flex flex-col space-y-6">
          
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                Exam Configuration
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Input previous years' questions for prediction
              </p>
            </div>

            {(subject || questionPapers) && (
              <button
                type="button"
                onClick={handleClearAll}
                className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 flex items-center gap-1 transition-colors px-2 py-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800"
                title="Reset form fields"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            )}
          </div>

          {/* Form Inputs Grid */}
          <div className="space-y-4">
            <InputField 
              id="subject" 
              label="Subject Name" 
              value={subject} 
              onChange={(e) => setSubject(e.target.value)} 
              placeholder="e.g., Computer Networks, Linear Algebra" 
              disabled={isLoading} 
              icon={BookOpen} 
              required
              error={subjectError}
              isValid={isSubjectValid}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <InputField 
                id="board" 
                label="Board / University" 
                value={board} 
                onChange={(e) => setBoard(e.target.value)} 
                placeholder="e.g., Stanford, Oxford, VTU" 
                disabled={isLoading} 
                icon={Building2} 
              />
              <InputField 
                id="academicYear" 
                label="Target Year" 
                value={academicYear} 
                onChange={(e) => setAcademicYear(e.target.value)} 
                placeholder="e.g., 2025–2026" 
                disabled={isLoading} 
                icon={Calendar} 
              />
            </div>

            <InputField 
              id="fieldOfStudy" 
              label="Field of Study" 
              value={fieldOfStudy} 
              onChange={(e) => setFieldOfStudy(e.target.value)} 
              placeholder="e.g., Computer Science, Electrical Eng" 
              disabled={isLoading} 
              icon={GraduationCap} 
            />

            {/* Analysis Focus Selector */}
            <div className="flex flex-col space-y-1.5 w-full">
              <label 
                htmlFor="analysisFocus" 
                className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between"
              >
                <span>Analysis Focus</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <SlidersHorizontal className="h-4 w-4" />
                </div>
                <select
                  id="analysisFocus"
                  value={analysisFocus}
                  onChange={(e) => setAnalysisFocus(e.target.value)}
                  disabled={isLoading}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-normal text-slate-900 dark:text-slate-100 pl-9 pr-9 appearance-none focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors cursor-pointer"
                >
                  <option value="Comprehensive">Comprehensive Analysis (All topics)</option>
                  <option value="Topic-wise Analysis">High-Yield Topics Only</option>
                  <option value="Year-wise Trend Analysis">Yearly Recurrence Trend</option>
                  <option value="Difficulty Pattern Analysis">Difficulty Level Shift</option>
                  <option value="Subject-specific Deep Dive">Deep Blueprint Mapping</option>
                </select>
                <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
                  <ChevronDown className="h-4 w-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Question Papers Section */}
          <div className="flex flex-col space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Question Papers <span className="text-rose-500">*</span>
              </label>
              
              {/* Mode switch */}
              <div className="flex items-center bg-slate-100 dark:bg-slate-800 p-0.5 rounded-lg border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setInputMode('upload')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    inputMode === 'upload'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  Files
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('manual')}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                    inputMode === 'manual'
                      ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  <AlignLeft className="w-3.5 h-3.5" />
                  Paste
                </button>
              </div>
            </div>

            {/* Upload Mode */}
            {inputMode === 'upload' ? (
              <div className="space-y-3">
                <FileUploader 
                  onFilesSelected={addFiles}
                  isLoading={isLoading}
                  isDragging={isDragging}
                  onDragEnter={(e) => handleDragEvents(e, true)}
                  onDragLeave={(e) => handleDragEvents(e, false)}
                  onDrop={handleDrop}
                  hasError={!isPapersValid && uploadedFiles.length > 0}
                />

                <PaperSelectionButtons 
                  onOpenCommunity={() => setIsCommunityModalOpen(true)}
                  onOpenLibrary={() => setIsLibraryModalOpen(true)}
                  isLoading={isLoading}
                />

                {uploadedFiles.length > 0 && (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Uploaded Files ({uploadedFiles.length})
                    </p>
                    {uploadedFiles.map(file => (
                      <div key={file.name}>
                        <div className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 p-2 rounded-lg text-xs">
                          <div className="flex items-center overflow-hidden min-w-0 pr-2">
                            <FileSpreadsheet className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0"/>
                            <span className="ml-2 text-slate-800 dark:text-slate-200 truncate font-medium" title={file.name}>
                              {file.name}
                            </span>
                            <span className="ml-2 text-slate-400 dark:text-slate-500 shrink-0 text-[10px] tabular-nums">
                              ({formatBytes(file.size)})
                            </span>
                          </div>
                          <button 
                            type="button"
                            onClick={() => removeFile(file.name)} 
                            disabled={isLoading} 
                            className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50 transition-colors"
                            aria-label={`Remove file ${file.name}`}
                          >
                            <X className="h-3.5 w-3.5"/>
                          </button>
                        </div>
                        {fileErrors[file.name] && (
                          <p className="text-[11px] text-rose-500 dark:text-rose-400 mt-0.5 ml-1 font-medium">
                            {fileErrors[file.name]}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {selectedCommunityPapers.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Community Papers ({selectedCommunityPapers.length})
                    </p>
                    {selectedCommunityPapers.map(paper => (
                      <div key={paper.id} className="flex items-center justify-between bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 p-2 rounded-lg text-xs">
                        <div className="flex items-center overflow-hidden min-w-0 pr-2">
                          <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0"/>
                          <span className="ml-2 text-slate-800 dark:text-slate-200 truncate font-medium">
                            {paper.subject} ({paper.academicYear})
                          </span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeCommunityPaper(paper.id)} 
                          disabled={isLoading} 
                          className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5"/>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {selectedLibraryPapers.length > 0 && (
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Library Papers ({selectedLibraryPapers.length})
                    </p>
                    {selectedLibraryPapers.map(paper => (
                      <div key={paper.id} className="flex items-center justify-between bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/40 p-2 rounded-lg text-xs">
                        <div className="flex items-center overflow-hidden min-w-0 pr-2">
                          <FileText className="h-4 w-4 text-indigo-600 dark:text-indigo-400 shrink-0"/>
                          <span className="ml-2 text-slate-800 dark:text-slate-200 truncate font-medium">
                            {paper.subject} ({paper.academicYear})
                          </span>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => removeLibraryPaper(paper.id)} 
                          disabled={isLoading} 
                          className="p-1 rounded hover:bg-rose-50 dark:hover:bg-rose-950/40 text-slate-400 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5"/>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              /* Manual Paste Mode */
              <div className="flex flex-col space-y-1.5">
                <textarea
                  value={questionPapers}
                  onChange={(e) => setQuestionPapers(e.target.value)}
                  disabled={isLoading}
                  placeholder={`Paste past examination questions here. For example:

2024 Exam:
1. Explain Dijkstra's shortest path algorithm.
2. Analyze time complexity of QuickSort vs MergeSort.

2023 Exam:
1. Describe Bellman-Ford shortest path algorithm.
2. Explain dynamic programming paradigm with examples.`}
                  className="w-full h-48 p-3 text-xs font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-colors resize-none"
                />

                <div className="flex items-center justify-between px-1 text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
                  <span>{charCount.toLocaleString()} chars · {lineCount} lines</span>
                  {questionPapers && (
                    <button
                      type="button"
                      onClick={() => setQuestionPapers('')}
                      className="hover:text-rose-600 dark:hover:text-rose-400 flex items-center gap-1 transition-colors"
                    >
                      <Trash2 className="w-3 h-3" /> Clear
                    </button>
                  )}
                </div>
              </div>
            )}

            {papersError && (
              <p className="text-[11px] font-medium text-rose-500 dark:text-rose-400 flex items-center gap-1">
                <AlertCircle className="w-3 h-3 shrink-0" />
                {papersError}
              </p>
            )}
          </div>
          
          {/* Anonymous upload option */}
          <div className="pt-1">
            <label className="flex items-center text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={isAnonymousUpload}
                onChange={(e) => setIsAnonymousUpload(e.target.checked)}
                disabled={isLoading}
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-700 text-indigo-600 focus:ring-indigo-500"
              />
              <span className="ml-2">Share paper anonymously to community library</span>
            </label>
          </div>

          {/* Form Error Notice */}
          {formError && (
            <div className="text-rose-600 dark:text-rose-400 text-xs font-medium bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 p-2.5 rounded-lg flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Analysis Action Button */}
          <button
            type="button"
            onClick={handleAnalyzeClick}
            disabled={isLoading || !isFormValid}
            className={`w-full flex items-center justify-center h-11 px-4 font-semibold text-sm rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              isLoading || !isFormValid
                ? 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs cursor-pointer'
            }`}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white" />
                Analyzing Examination Patterns...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="h-4 w-4" />
                Analyze & Predict Questions
              </span>
            )}
          </button>

        </div>
      </aside>

      {isCommunityModalOpen && (
        <CommunityPapersModal 
          onClose={() => setIsCommunityModalOpen(false)}
          onSelect={handleSelectCommunityPapers}
        />
      )}
      {isLibraryModalOpen && (
        <MyLibraryModal 
          onClose={() => setIsLibraryModalOpen(false)}
          onSelect={handleSelectLibraryPapers}
        />
      )}
    </>
  );
};

export default React.memo(InputPanel);
