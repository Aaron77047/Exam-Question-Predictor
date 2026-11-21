import React, { useState } from 'react';
import { InputPanel } from '../components/forms/InputPanel';
import { ResultsPanel } from '../components/results/ResultsPanel';
import { ConfirmationModal } from '../components/ConfirmationModal';
import { useAnalysis } from '../hooks/useAnalysis';

export const AnalysisPage: React.FC = () => {
  const { startAnalysis, isLoading } = useAnalysis();

  const [subject, setSubject] = useState<string>('');
  const [board, setBoard] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('');
  const [fieldOfStudy, setFieldOfStudy] = useState<string>('');
  const [analysisFocus, setAnalysisFocus] = useState<string>('Comprehensive');
  const [questionPapers, setQuestionPapers] = useState<string>('');
  const [isAnonymousUpload, setIsAnonymousUpload] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState<boolean>(false);

  const handleAnalyzeClick = () => {
    if (!subject.trim() || !questionPapers.trim()) {
      setFormError('Please provide both a subject and the question papers.');
      return;
    }
    setFormError(null);
    setIsConfirmationModalOpen(true);
  };

  const handleConfirmAnalysis = async () => {
    setIsConfirmationModalOpen(false);
    await startAnalysis({
      subject,
      board,
      academicYear,
      fieldOfStudy,
      analysisFocus,
      questionPapers,
      isAnonymousUpload,
    });
  };

  const handleSetSubject = (value: string) => {
    setSubject(value);
    if (formError) setFormError(null);
  };

  const handleSetQuestionPapers = (value: string) => {
    setQuestionPapers(value);
    if (formError) setFormError(null);
  };

  return (
    <div className="flex-grow flex flex-col md:flex-row w-full">
      <InputPanel
        subject={subject}
        setSubject={handleSetSubject}
        board={board}
        setBoard={setBoard}
        academicYear={academicYear}
        setAcademicYear={setAcademicYear}
        fieldOfStudy={fieldOfStudy}
        setFieldOfStudy={setFieldOfStudy}
        analysisFocus={analysisFocus}
        setAnalysisFocus={setAnalysisFocus}
        questionPapers={questionPapers}
        setQuestionPapers={handleSetQuestionPapers}
        isAnonymousUpload={isAnonymousUpload}
        setIsAnonymousUpload={setIsAnonymousUpload}
        onAnalyze={handleAnalyzeClick}
        isLoading={isLoading}
        formError={formError}
      />
      <ResultsPanel subject={subject} />

      {isConfirmationModalOpen && (
        <ConfirmationModal
          isOpen={isConfirmationModalOpen}
          onClose={() => setIsConfirmationModalOpen(false)}
          onConfirm={handleConfirmAnalysis}
          subject={subject}
        />
      )}
    </div>
  );
};

export default AnalysisPage;
