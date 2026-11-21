import React, { createContext, useState, useContext, useEffect } from 'react';
import type { AppPaper } from '../types';
import {
  loadValidatedPapers,
  saveValidatedPapers,
  MAX_LOCAL_PAPER_CONTENT_CHARS,
} from '../utils/storage';

interface PapersContextType {
  papers: AppPaper[];
  addPaper: (paper: Omit<AppPaper, 'id' | 'uploadDate'>) => void;
  deletePaper: (id: string) => void;
}

const PapersContext = createContext<PapersContextType | undefined>(undefined);

function generatePaperId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 11)}`;
}

export const PapersProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [papers, setPapers] = useState<AppPaper[]>([]);

  useEffect(() => {
    setPapers(loadValidatedPapers());
  }, []);

  const addPaper = (paperData: Omit<AppPaper, 'id' | 'uploadDate'>) => {
    const subject = paperData.subject.trim().slice(0, 200);
    const fileName = paperData.fileName.trim().slice(0, 255);
    const content = paperData.content.slice(0, MAX_LOCAL_PAPER_CONTENT_CHARS);
    if (!subject || !fileName || !content) {
      return;
    }

    const newPaper: AppPaper = {
      subject,
      board: paperData.board.trim().slice(0, 200),
      academicYear: paperData.academicYear.trim().slice(0, 64),
      fieldOfStudy: paperData.fieldOfStudy.trim().slice(0, 200),
      content,
      fileName,
      id: generatePaperId(),
      uploadDate: new Date().toISOString(),
    };

    setPapers((prev) => saveValidatedPapers([newPaper, ...prev]));
  };

  const deletePaper = (id: string) => {
    setPapers((prev) => saveValidatedPapers(prev.filter((p) => p.id !== id)));
  };

  return (
    <PapersContext.Provider value={{ papers, addPaper, deletePaper }}>
      {children}
    </PapersContext.Provider>
  );
};

export const usePapers = () => {
  const context = useContext(PapersContext);
  if (!context)
    throw new Error('usePapers must be used within a PapersProvider');
  return context;
};
