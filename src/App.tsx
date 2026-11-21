
import React, { useState, Suspense, lazy } from 'react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { ConfirmationModal } from './components/ConfirmationModal';
import { AppProvider } from './contexts/AppContext';
import { useAuth } from './hooks/useAuth';
import { useAnalysis } from './hooks/useAnalysis';
import { useAppView } from './hooks/useAppView';
import ErrorBoundary from './components/ErrorBoundary';
import { Loader } from './components/Loader';

const AuthModal = lazy(() => import('./components/AuthModal').then(module => ({ default: module.AuthModal })));
const HistoryPanel = lazy(() => import('./components/HistoryPanel').then(module => ({ default: module.HistoryPanel })));
const PapersPanel = lazy(() => import('./components/PapersPanel').then(module => ({ default: module.PapersPanel })));

const AppContent: React.FC = () => {
  const {
    currentUser,
    isAuthModalOpen,
    isAuthLoading,
    isAuthenticating,
    authError,
    loginWithGoogle,
    openAuthModal,
    closeAuthModal,
  } = useAuth();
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
    if (!currentUser) {
      setFormError('Please sign in with Google before running an AI analysis.');
      openAuthModal();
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
        return (
          <Suspense fallback={<Loader />}>
            <HistoryPanel />
          </Suspense>
        );
      case 'papers':
        return (
          <Suspense fallback={<Loader />}>
            <PapersPanel />
          </Suspense>
        );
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
          {isAuthModalOpen && (
            <AuthModal
              onGoogleSignIn={loginWithGoogle}
              onClose={closeAuthModal}
              isLoading={isAuthenticating}
              error={authError}
            />
          )}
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