import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import type { AnalysisResult, HistoryEntry } from '../types';
import { analyzeQuestionPapers } from '../services/geminiService';
import { db, collection, doc, setDoc, query, orderBy, onSnapshot } from '../firebase';
import { useAuth } from './AuthContext';

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
  }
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
    startAnalysis: (params: { subject: string; board: string; academicYear: string; fieldOfStudy: string; analysisFocus: string; questionPapers: string; isAnonymousUpload: boolean; }) => Promise<void>;
    clearError: () => void;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export const AnalysisProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { currentUser, isAuthLoading } = useAuth();
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [history, setHistory] = useState<HistoryEntry[]>([]);
    const [isHistoryLoading, setIsHistoryLoading] = useState<boolean>(true);
    const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<HistoryEntry | null>(null);
    
    const handleFirestoreError = (error: unknown, operationType: OperationType, path: string | null) => {
        const errInfo: FirestoreErrorInfo = {
            error: error instanceof Error ? error.message : String(error),
            authInfo: {
                userId: currentUser?.uid,
                email: currentUser?.email,
                emailVerified: true, // Assuming verified for Google login
                isAnonymous: false,
            },
            operationType,
            path
        };
        console.error('Firestore Error: ', JSON.stringify(errInfo));
        throw new Error(JSON.stringify(errInfo));
    };

    useEffect(() => {
        if (isAuthLoading) return;

        if (!currentUser) {
            // Fallback to local storage for guest users
            const storedHistory = localStorage.getItem('analysisHistory');
            if (storedHistory) {
                const parsedHistory = JSON.parse(storedHistory);
                setHistory(parsedHistory);
                if (parsedHistory.length > 0 && !selectedHistoryEntry) {
                    setSelectedHistoryEntry(parsedHistory[0]);
                }
            }
            setIsHistoryLoading(false);
            return;
        }

        // Real-time sync with Firestore for logged-in users
        const historyPath = `users/${currentUser.uid}/history`;
        const q = query(collection(db, historyPath), orderBy('timestamp', 'desc'));
        
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const historyData: HistoryEntry[] = [];
            snapshot.forEach((doc) => {
                historyData.push({ id: doc.id, ...doc.data() } as HistoryEntry);
            });
            setHistory(historyData);
            if (historyData.length > 0 && !selectedHistoryEntry) {
                setSelectedHistoryEntry(historyData[0]);
            }
            setIsHistoryLoading(false);
        }, (err) => {
            handleFirestoreError(err, OperationType.LIST, historyPath);
            setIsHistoryLoading(false);
        });

        return () => unsubscribe();
    }, [currentUser, isAuthLoading]);

    const startAnalysis = useCallback(async (params: { subject: string; board: string; academicYear: string; fieldOfStudy: string; analysisFocus: string; questionPapers: string; isAnonymousUpload: boolean; }) => {
        setIsLoading(true);
        setError(null);
        setAnalysisResult(null);

        try {
            const { subject, board, academicYear, fieldOfStudy, analysisFocus, questionPapers, isAnonymousUpload } = params;
            const result = await analyzeQuestionPapers({ subject, board, academicYear, fieldOfStudy, analysisFocus, questionPapers });
            setAnalysisResult(result);
            
            const newHistoryEntry: Partial<HistoryEntry> = {
                timestamp: new Date().toISOString(),
                inputs: { subject, board, academicYear, fieldOfStudy, analysisFocus },
                result,
            };
            
            if (currentUser) {
                const historyPath = `users/${currentUser.uid}/history`;
                const newDocRef = doc(collection(db, historyPath));
                try {
                    await setDoc(newDocRef, { ...newHistoryEntry, userId: currentUser.uid });
                } catch (err) {
                    handleFirestoreError(err, OperationType.CREATE, historyPath);
                }
            } else {
                // Save to local storage for guest users
                const entryWithId = { ...newHistoryEntry, id: new Date().toISOString() } as HistoryEntry;
                setHistory(prevHistory => {
                    const updatedHistory = [entryWithId, ...prevHistory];
                    localStorage.setItem('analysisHistory', JSON.stringify(updatedHistory));
                    return updatedHistory;
                });
            }
            
            if (isAnonymousUpload) {
                console.log("Simulating anonymous upload of question paper data.");
            }
        } catch (e: any) {
            console.error(e);
            setError(e.message || 'Failed to analyze the papers. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [currentUser]);

    const clearError = () => setError(null);

    return (
        <AnalysisContext.Provider value={{ 
            analysisResult, 
            isLoading, 
            error, 
            history, 
            isHistoryLoading, 
            selectedHistoryEntry,
            setHistory, 
            setSelectedHistoryEntry,
            startAnalysis, 
            clearError 
        }}>
            {children}
        </AnalysisContext.Provider>
    );
};

export const useAnalysis = () => {
    const context = useContext(AnalysisContext);
    if (!context) throw new Error('useAnalysis must be used within an AnalysisProvider');
    return context;
};
