
import React, { useState, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { PapersPanel } from './components/PapersPanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AppProvider } from './contexts/AppContext';
import { useAuth } from './hooks/useAuth';
import { useAnalysis } from './hooks/useAnalysis';
import { useAppView } from './hooks/useAppView';
import ErrorBoundary from './components/ErrorBoundary';
import { Loader } from './components/Loader';

const AuthModal = lazy(() => import('./components/AuthModal').then(module => ({ default: module.AuthModal })));

const AppContent: React.FC = () => {
  const { isAuthModalOpen, isAuthLoading, login, loginWithGoogle, closeAuthModal } = useAuth();
  const { startAnalysis, isLoading } = useAnalysis();
  const { activeView } = useAppView();

  // Form state remains here as it's local to the analysis submission process
  const [subject, setSubject] = useState<string>('');
  const [board, setBoard] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('');
  const [fieldOfStudy, setFieldOfStudy] = useState<string>('');
  const [analysisFocus, setAnalysisFocus] = useState<string>('Comprehensive');
  const [questionPapers, setQuestionPapers] = useState<string>('');
  const [isAnonymousUpload, setIsAnonymousUpload] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState<boolean>(false);
  
  if (isAuthLoading) {
    return <Loader />;
  }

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
    await startAnalysis({ subject, board, academicYear, fieldOfStudy, analysisFocus, questionPapers, isAnonymousUpload });
  };

  // Clear form error when user starts typing in required fields
  const handleSetSubject = (value: string) => { setSubject(value); if (formError) setFormError(null); };
  const handleSetQuestionPapers = (value: string) => { setQuestionPapers(value); if (formError) setFormError(null); };
  
  const renderActiveView = () => {
    switch (activeView) {
      case 'analysis':
        return (
          <>
            <InputPanel
              subject={subject} setSubject={handleSetSubject}
              board={board} setBoard={setBoard}
              academicYear={academicYear} setAcademicYear={setAcademicYear}
              fieldOfStudy={fieldOfStudy} setFieldOfStudy={setFieldOfStudy}
              analysisFocus={analysisFocus} setAnalysisFocus={setAnalysisFocus}
              questionPapers={questionPapers} setQuestionPapers={handleSetQuestionPapers}
              isAnonymousUpload={isAnonymousUpload} setIsAnonymousUpload={setIsAnonymousUpload}
              onAnalyze={handleAnalyzeClick}
              isLoading={isLoading}
              formError={formError}
            />
            <ResultsPanel
              subject={subject}
            />
          </>
        );
      case 'history':
        return <HistoryPanel />;
      case 'papers':
        return <PapersPanel />;
      default:
        return null;
    }
  };

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen font-sans bg-background text-foreground">
        <Header />
        <main className="flex-grow flex flex-col md:flex-row container mx-auto p-4 md:p-0">
          {renderActiveView()}
        </main>
        <Suspense fallback={<Loader />}>
          {isAuthModalOpen && <AuthModal onRegister={login} onGoogleSignIn={loginWithGoogle} onClose={closeAuthModal} />}
        </Suspense>
        {isConfirmationModalOpen && (
          <ConfirmationModal
            isOpen={isConfirmationModalOpen}
            onClose={() => setIsConfirmationModalOpen(false)}
            onConfirm={handleConfirmAnalysis}
            subject={subject}
          />
        )}
      </div>
    </ErrorBoundary>
  );
};


const App: React.FC = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

export default App;