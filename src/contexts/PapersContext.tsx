import React, { createContext, useState, useContext, useEffect } from 'react';
import type { AppPaper } from '../types';

interface PapersContextType {
    papers: AppPaper[];
    addPaper: (paper: Omit<AppPaper, 'id' | 'uploadDate'>) => void;
    deletePaper: (id: string) => void;
}

const PapersContext = createContext<PapersContextType | undefined>(undefined);

export const PapersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [papers, setPapers] = useState<AppPaper[]>([]);

    useEffect(() => {
        const storedPapers = localStorage.getItem('myPapers');
        if (storedPapers) {
            setPapers(JSON.parse(storedPapers));
        }
    }, []);

    const addPaper = (paperData: Omit<AppPaper, 'id' | 'uploadDate'>) => {
        const newPaper: AppPaper = {
            ...paperData,
            id: Math.random().toString(36).substr(2, 9),
            uploadDate: new Date().toISOString(),
        };
        setPapers(prev => {
            const updated = [newPaper, ...prev];
            localStorage.setItem('myPapers', JSON.stringify(updated));
            return updated;
        });
    };

    const deletePaper = (id: string) => {
        setPapers(prev => {
            const updated = prev.filter(p => p.id !== id);
            localStorage.setItem('myPapers', JSON.stringify(updated));
            return updated;
        });
    };

    return (
        <PapersContext.Provider value={{ papers, addPaper, deletePaper }}>
            {children}
        </PapersContext.Provider>
    );
};

export const usePapers = () => {
    const context = useContext(PapersContext);
    if (!context) throw new Error('usePapers must be used within a PapersProvider');
    return context;
};
