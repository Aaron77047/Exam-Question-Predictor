import React, { useState, useEffect, useCallback } from 'react';
import { BookOpen, Building2, Calendar, GraduationCap, FileText, X, Info, Sparkles, Settings2 } from 'lucide-react';
import { CommunityPapersModal } from './CommunityPapersModal';
import { MyLibraryModal } from './MyLibraryModal';
import type { CommunityPaper, AppPaper } from '../types';
import { usePapers } from '../hooks/usePapers';
import { readFileContent } from '../utils/fileReader';
import InputField from './shared/InputField';
import FileUploader from './layout/FileUploader';
import PaperSelectionButtons from './layout/PaperSelectionButtons';
import { motion } from 'framer-motion';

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
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [fileErrors, setFileErrors] = useState<Record<string, string>>({});
  const [selectedCommunityPapers, setSelectedCommunityPapers] = useState<CommunityPaper[]>([]);
  const [selectedLibraryPapers, setSelectedLibraryPapers] = useState<AppPaper[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isCommunityModalOpen, setIsCommunityModalOpen] = useState(false);
  const [isLibraryModalOpen, setIsLibraryModalOpen] = useState(false);
  const { addPaper } = usePapers();

  useEffect(() => {
    const processPapers = async () => {
      let allContent = '';
      const newErrors: Record<string, string> = {};

      if (uploadedFiles.length > 0) {
        const fileProcessingPromises = uploadedFiles.map(async (file) => {
          try {
            const content = await readFileContent(file);
            return { name: file.name, content };
          } catch (error: any) {
            newErrors[file.name] = error.message || 'Failed to read file';
            return { name: file.name, content: null };
          }
        });
        
        const results = await Promise.all(fileProcessingPromises);
        const successfulContents = results
          .filter(r => r.content !== null)
          .map(r => r.content);
        
        allContent = successfulContents.join('\n\n--- End of Paper ---\n\n');
      } else if (selectedCommunityPapers.length > 0) {
        allContent = selectedCommunityPapers.map(p => p.content).join('\n\n--- End of Paper ---\n\n');
      } else if (selectedLibraryPapers.length > 0) {
        allContent = selectedLibraryPapers.map(p => p.content).join('\n\n--- End of Paper ---\n\n');
      }
      
      setFileErrors(newErrors);
      setQuestionPapers(allContent);
    };

    if (uploadedFiles.length > 0 || selectedCommunityPapers.length > 0 || selectedLibraryPapers.length > 0) {
        processPapers();
    } else {
        setQuestionPapers('');
    }
  }, [uploadedFiles, selectedCommunityPapers, selectedLibraryPapers, setQuestionPapers]);

  const handleSelectCommunityPapers = (papers: CommunityPaper[]) => {
      setSelectedCommunityPapers(papers);
      setSelectedLibraryPapers([]);
      setUploadedFiles([]);
      setFileErrors({});
      setIsCommunityModalOpen(false);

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

      if (papers.length > 0) {
        const firstPaper = papers[0];
        setSubject(firstPaper.subject);
        setBoard(firstPaper.board);
        setAcademicYear(firstPaper.academicYear);
        setFieldOfStudy(firstPaper.fieldOfStudy);
      }
  };

  const addFiles = useCallback((files: FileList) => {
    const newFiles = Array.from(files);
    setSelectedCommunityPapers([]);
    setSelectedLibraryPapers([]);
    setFileErrors({});
    setUploadedFiles(prevFiles => {
      const existingFileNames = new Set(prevFiles.map(f => f.name));
      const uniqueNewFiles = newFiles.filter(f => !existingFileNames.has(f.name));
      return [...prevFiles, ...uniqueNewFiles];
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
  }

  const removeLibraryPaper = (paperId: string) => {
    setSelectedLibraryPapers(prevPapers => prevPapers.filter(p => p.id !== paperId));
  }
  
  const handleDragEvents = (e: React.DragEvent<HTMLDivElement>, isEntering: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(isEntering);
  };
  
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    handleDragEvents(e, false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };
  
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  }

  const handleAnalyze = async () => {
    for (const file of uploadedFiles) {
        if (!fileErrors[file.name]) {
            try {
                const content = await readFileContent(file);
                addPaper({
                    subject,
                    board,
                    academicYear,
                    fieldOfStudy,
                    content,
                    fileName: file.name
                });
            } catch (e) {
                console.error("Failed to save paper to history:", file.name, e);
            }
        }
    }
    onAnalyze();
  };

  return (
    <>
    <aside className="w-full md:w-[400px] lg:w-[450px] p-4 md:p-6 bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 md:h-[calc(100vh-64px)] md:sticky md:top-[64px] overflow-y-auto custom-scrollbar flex-shrink-0">
      <div className="flex flex-col h-full">
        <div className="mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-blue-500" />
                Exam Details
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Provide details to contextualize the analysis.</p>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
            <div className="sm:col-span-2">
                <InputField id="subject" label="Subject Name *" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="e.g., Physics" disabled={isLoading} icon={BookOpen} helperText="The main subject of the exam." />
            </div>
            <InputField id="board" label="Board / University" value={board} onChange={(e) => setBoard(e.target.value)} placeholder="e.g., MIT, CBSE" disabled={isLoading} icon={Building2} />
            <InputField id="academicYear" label="Academic Year" value={academicYear} onChange={(e) => setAcademicYear(e.target.value)} placeholder="e.g., 2023-2024" disabled={isLoading} icon={Calendar} />
            <div className="sm:col-span-2">
                <InputField id="fieldOfStudy" label="Field of Study" value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)} placeholder="e.g., Computer Science" disabled={isLoading} icon={GraduationCap} />
            </div>
        </div>

        <div className="flex-grow flex flex-col mb-6 mt-2">
          <label className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider">
            Question Papers *
          </label>
           
           <FileUploader 
              onFilesSelected={addFiles}
              isLoading={isLoading}
              isDragging={isDragging}
              onDragEnter={(e) => handleDragEvents(e, true)}
              onDragLeave={(e) => handleDragEvents(e, false)}
              onDrop={handleDrop}
           />

            <div className="relative flex items-center justify-center my-6">
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
                <span className="flex-shrink mx-4 text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest">Or Select From</span>
                <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
            </div>

            <PaperSelectionButtons 
                onOpenCommunity={() => setIsCommunityModalOpen(true)}
                onOpenLibrary={() => setIsLibraryModalOpen(true)}
                isLoading={isLoading}
            />

            {uploadedFiles.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                    <h4 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Uploaded Files</h4>
                    {uploadedFiles.map(file => (
                        <div key={file.name}>
                            <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 p-2 rounded-xl text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                                <div className="flex items-center overflow-hidden">
                                    <FileText className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0"/>
                                    <span className="ml-2 text-gray-700 dark:text-gray-200 truncate font-medium" title={file.name}>{file.name}</span>
                                    <span className="ml-2 text-gray-400 dark:text-gray-500 flex-shrink-0 text-xs">{formatBytes(file.size)}</span>
                                </div>
                                <button onClick={() => removeFile(file.name)} disabled={isLoading} className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 disabled:opacity-50 transition-colors">
                                    <X className="h-4 w-4"/>
                                </button>
                            </div>
                            {fileErrors[file.name] && (
                                <p className="text-xs text-red-500 dark:text-red-400 mt-1 ml-2 px-1">
                                    Error: {fileErrors[file.name]}
                                </p>
                            )}
                        </div>
                    ))}
                </motion.div>
            )}

            {selectedCommunityPapers.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                    <h4 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Selected Community Papers</h4>
                    {selectedCommunityPapers.map(paper => (
                        <div key={paper.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 p-2 rounded-xl text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                            <div className="flex items-center overflow-hidden">
                                <FileText className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0"/>
                                <span className="ml-2 text-gray-700 dark:text-gray-200 truncate font-medium" title={`${paper.subject} - ${paper.board}`}>
                                    {paper.subject} ({paper.academicYear})
                                </span>
                            </div>
                            <button onClick={() => removeCommunityPaper(paper.id)} disabled={isLoading} className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 disabled:opacity-50 transition-colors">
                                <X className="h-4 w-4"/>
                            </button>
                        </div>
                    ))}
                </motion.div>
            )}

            {selectedLibraryPapers.length > 0 && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-4 space-y-2 max-h-32 overflow-y-auto pr-2 custom-scrollbar">
                    <h4 className="text-[10px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Selected Library Papers</h4>
                    {selectedLibraryPapers.map(paper => (
                        <div key={paper.id} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 p-2 rounded-xl text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
                            <div className="flex items-center overflow-hidden">
                                <FileText className="h-4 w-4 text-blue-500 dark:text-blue-400 flex-shrink-0"/>
                                <span className="ml-2 text-gray-700 dark:text-gray-200 truncate font-medium" title={`${paper.subject} - ${paper.board}`}>
                                    {paper.subject} ({paper.academicYear})
                                </span>
                            </div>
                            <button onClick={() => removeLibraryPaper(paper.id)} disabled={isLoading} className="p-1.5 rounded-full hover:bg-red-100 dark:hover:bg-red-900/30 text-gray-400 hover:text-red-600 dark:text-gray-500 dark:hover:text-red-400 disabled:opacity-50 transition-colors">
                                <X className="h-4 w-4"/>
                            </button>
                        </div>
                    ))}
                </motion.div>
            )}
        </div>
        
        <div className="mb-6">
          <label htmlFor="analysisFocus" className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
            Analysis Focus
          </label>
          <select
            id="analysisFocus"
            value={analysisFocus}
            onChange={(e) => setAnalysisFocus(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900/50 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:ring-blue-400/50 dark:focus:border-blue-400 transition-all text-sm font-medium appearance-none cursor-pointer"
            style={{ backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`, backgroundPosition: `right 0.5rem center`, backgroundRepeat: `no-repeat`, backgroundSize: `1.5em 1.5em`, paddingRight: `2.5rem` }}
          >
            <option value="Comprehensive" className="bg-white dark:bg-gray-800">Comprehensive (Default)</option>
            <option value="Topic-wise Analysis" className="bg-white dark:bg-gray-800">Topic-wise Analysis</option>
            <option value="Year-wise Trend Analysis" className="bg-white dark:bg-gray-800">Year-wise Trend Analysis</option>
            <option value="Subject-specific Deep Dive" className="bg-white dark:bg-gray-800">Subject-specific Deep Dive</option>
            <option value="Difficulty Pattern Analysis" className="bg-white dark:bg-gray-800">Difficulty Pattern Analysis</option>
          </select>
        </div>

        <div className="mb-6">
            <label className="flex items-center text-sm text-gray-700 dark:text-gray-300 cursor-pointer group">
                <div className="relative flex items-center justify-center">
                    <input
                        type="checkbox"
                        checked={isAnonymousUpload}
                        onChange={(e) => setIsAnonymousUpload(e.target.checked)}
                        disabled={isLoading || uploadedFiles.length === 0}
                        className="peer sr-only"
                    />
                    <div className={`w-5 h-5 border-2 rounded transition-all ${isAnonymousUpload ? 'bg-blue-600 border-blue-600' : 'bg-transparent border-gray-300 dark:border-gray-600'} ${uploadedFiles.length === 0 ? 'opacity-50' : 'group-hover:border-blue-500'}`}></div>
                    <svg className={`absolute w-3 h-3 text-white pointer-events-none transition-opacity ${isAnonymousUpload ? 'opacity-100' : 'opacity-0'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <span className={`ml-3 font-medium ${uploadedFiles.length === 0 ? 'text-gray-400 dark:text-gray-600' : ''}`}>Contribute anonymously</span>
                <div className="relative group/tooltip flex items-center ml-1.5">
                    <Info className="h-4 w-4 text-gray-400 hover:text-gray-600 dark:text-gray-500 dark:hover:text-gray-300 transition-colors" />
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 text-xs text-white bg-gray-900 dark:bg-gray-800 shadow-xl rounded-lg opacity-0 group-hover/tooltip:opacity-100 transition-opacity pointer-events-none z-30 font-medium">
                        If checked, this question paper data will be added to a public database to help other students. Your personal information will not be included. Only available for your own uploads.
                        <svg className="absolute text-gray-900 dark:text-gray-800 h-2 w-full left-0 top-full" x="0px" y="0px" viewBox="0 0 255 255"><polygon className="fill-current" points="0,0 127.5,127.5 255,0"/></svg>
                    </div>
                </div>
            </label>
        </div>
        
        {formError && <p className="text-red-500 dark:text-red-400 text-sm text-center mb-4 font-medium bg-red-50 dark:bg-red-900/20 p-2 rounded-lg">{formError}</p>}

        <motion.button
          whileHover={{ scale: isLoading || !subject || !questionPapers ? 1 : 1.02 }}
          whileTap={{ scale: isLoading || !subject || !questionPapers ? 1 : 0.98 }}
          onClick={handleAnalyze}
          disabled={isLoading || !subject || !questionPapers}
          className="w-full flex items-center justify-center py-3.5 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 disabled:from-gray-400 disabled:to-gray-500 dark:disabled:from-gray-700 dark:disabled:to-gray-800 disabled:text-gray-200 dark:disabled:text-gray-400 disabled:shadow-none disabled:cursor-not-allowed transition-all duration-200"
        >
          {isLoading ? (
            <>
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                className="mr-3"
              >
                <Settings2 className="h-5 w-5 text-white" />
              </motion.div>
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="h-5 w-5 mr-2" />
              Analyze & Predict
            </>
          )}
        </motion.button>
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
