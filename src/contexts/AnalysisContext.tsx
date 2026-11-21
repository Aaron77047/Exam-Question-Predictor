import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from 'react';
import type { AnalysisResult, HistoryEntry } from '../types';
import {
  analyzeQuestionPapers,
  AuthRequiredError,
} from '../services/geminiService';
import {
  db,
  collection,
  doc,
  setDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  onSnapshot,
} from '../firebase';
import { useAuth } from './AuthContext';
import {
  loadValidatedHistory,
  saveValidatedHistory,
  safeRemoveStorageItem,
  STORAGE_KEYS,
} from '../utils/storage';
import {
  validateAnalysisResult,
  validateHistoryInputs,
} from '../utils/validateAnalysisResult';

enum OperationType {
  CREATE = 'create',
  DELETE = 'delete',
  LIST = 'list',
}

interface AnalysisContextType {
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
  history: HistoryEntry[];
  isHistoryLoading: boolean;
  selectedHistoryEntry: HistoryEntry | null;
  setHistory: (history: HistoryEntry[]) => void;
  setSelectedHistoryEntry: (entry: HistoryEntry | null) => void;
  startAnalysis: (params: {
    subject: string;
    board: string;
    academicYear: string;
    fieldOfStudy: string;
    analysisFocus: string;
    questionPapers: string;
    isAnonymousUpload: boolean;
  }) => Promise<void>;
  deleteHistoryEntry: (entryId: string) => Promise<void>;
  clearHistory: () => Promise<void>;
  clearError: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(
  undefined
);

const MAX_FIRESTORE_HISTORY = 25;

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { currentUser, isAuthLoading, openAuthModal } = useAuth();
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
  const [selectedHistoryEntry, setSelectedHistoryEntry] =
    useState<HistoryEntry | null>(null);

  const reportSafeFirestoreFailure = useCallback(
    (err: unknown, operationType: OperationType) => {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : 'unknown';
      console.warn('Firestore operation failed', {
        operationType,
        code,
        emailVerified: currentUser?.emailVerified ?? false,
        isAnonymous: currentUser?.isAnonymous ?? false,
      });
    },
    [currentUser?.emailVerified, currentUser?.isAnonymous]
  );

  useEffect(() => {
    if (isAuthLoading) return;

    if (!currentUser) {
      const localHistory = loadValidatedHistory();
      setHistory(localHistory);
      setSelectedHistoryEntry((prev) =>
        prev && localHistory.some((h) => h.id === prev.id)
          ? prev
          : localHistory[0] ?? null
      );
      setIsHistoryLoading(false);
      return;
    }

    setIsHistoryLoading(true);
    const historyPath = `users/${currentUser.uid}/history`;
    const q = query(
      collection(db, historyPath),
      orderBy('timestamp', 'desc'),
      limit(MAX_FIRESTORE_HISTORY)
    );

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const historyData: HistoryEntry[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          try {
            const inputs = validateHistoryInputs(data.inputs);
            const result = validateAnalysisResult(data.result);
            if (typeof data.timestamp === 'string') {
              historyData.push({
                id: docSnap.id,
                timestamp: data.timestamp,
                inputs,
                result,
              });
            }
          } catch {
            // Skip malformed remote history documents instead of crashing UI
          }
        });
        setHistory(historyData);
        setSelectedHistoryEntry((prev) =>
          prev && historyData.some((h) => h.id === prev.id)
            ? prev
            : historyData[0] ?? null
        );
        setIsHistoryLoading(false);
      },
      (err) => {
        reportSafeFirestoreFailure(err, OperationType.LIST);
        setError('Unable to load your saved history right now.');
        setIsHistoryLoading(false);
      }
    );

    return () => unsubscribe();
  }, [currentUser, isAuthLoading, reportSafeFirestoreFailure]);

  const startAnalysis = useCallback(
    async (params: {
      subject: string;
      board: string;
      academicYear: string;
      fieldOfStudy: string;
      analysisFocus: string;
      questionPapers: string;
      isAnonymousUpload: boolean;
    }) => {
      if (!currentUser) {
        setError('Please sign in with Google to run an AI analysis.');
        openAuthModal();
        return;
      }

      setIsLoading(true);
      setError(null);
      setAnalysisResult(null);

      try {
        const {
          subject,
          board,
          academicYear,
          fieldOfStudy,
          analysisFocus,
          questionPapers,
        } = params;
        const result = await analyzeQuestionPapers({
          subject,
          board,
          academicYear,
          fieldOfStudy,
          analysisFocus,
          questionPapers,
        });
        setAnalysisResult(result);

        const validatedInputs = validateHistoryInputs({
          subject,
          board,
          academicYear,
          fieldOfStudy,
          analysisFocus,
        });
        const timestamp = new Date().toISOString();

        const historyPath = `users/${currentUser.uid}/history`;
        const newDocRef = doc(collection(db, historyPath));
        try {
          await setDoc(newDocRef, {
            userId: currentUser.uid,
            timestamp,
            inputs: validatedInputs,
            result,
          });
        } catch (err) {
          reportSafeFirestoreFailure(err, OperationType.CREATE);
          setError(
            'Analysis completed, but saving to your cloud history failed.'
          );
        }
      } catch (e: unknown) {
        if (e instanceof AuthRequiredError) {
          setError(e.message);
          openAuthModal();
        } else if (e instanceof Error && e.message) {
          setError(e.message);
        } else {
          setError('Failed to analyze the papers. Please try again.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    [currentUser, openAuthModal, reportSafeFirestoreFailure]
  );

  const deleteHistoryEntry = useCallback(
    async (entryId: string) => {
      if (currentUser) {
        try {
          await deleteDoc(doc(db, `users/${currentUser.uid}/history`, entryId));
        } catch (err) {
          reportSafeFirestoreFailure(err, OperationType.DELETE);
          setError('Unable to delete the selected history entry.');
        }
        return;
      }

      setHistory((prev) => {
        const updated = saveValidatedHistory(
          prev.filter((entry) => entry.id !== entryId)
        );
        setSelectedHistoryEntry((selected) =>
          selected?.id === entryId ? updated[0] ?? null : selected
        );
        return updated;
      });
    },
    [currentUser, reportSafeFirestoreFailure]
  );

  const clearHistory = useCallback(async () => {
    if (currentUser) {
      try {
        await Promise.all(
          history.map((entry) =>
            deleteDoc(doc(db, `users/${currentUser.uid}/history`, entry.id))
          )
        );
        setSelectedHistoryEntry(null);
      } catch (err) {
        reportSafeFirestoreFailure(err, OperationType.DELETE);
        setError('Unable to clear all history entries right now.');
      }
      return;
    }

    setHistory([]);
    setSelectedHistoryEntry(null);
    safeRemoveStorageItem(STORAGE_KEYS.history);
  }, [currentUser, history, reportSafeFirestoreFailure]);

  const clearError = () => setError(null);

  return (
    <AnalysisContext.Provider
      value={{
        analysisResult,
        isLoading,
        error,
        history,
        isHistoryLoading,
        selectedHistoryEntry,
        setHistory,
        setSelectedHistoryEntry,
        startAnalysis,
        deleteHistoryEntry,
        clearHistory,
        clearError,
      }}
    >
      {children}
    </AnalysisContext.Provider>
  );
};

export const useAnalysis = () => {
  const context = useContext(AnalysisContext);
  if (!context)
    throw new Error('useAnalysis must be used within an AnalysisProvider');
  return context;
};
