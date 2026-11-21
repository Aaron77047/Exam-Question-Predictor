import type { AppPaper, HistoryEntry } from '../types';
import {
  isPlainObject,
  validateAnalysisResult,
  validateHistoryInputs,
} from './validateAnalysisResult';

export const STORAGE_KEYS = {
  history: 'analysisHistory',
  papers: 'myPapers',
  theme: 'theme',
  fontColor: 'fontColor',
} as const;

export const MAX_LOCAL_PAPERS = 25;
export const MAX_LOCAL_PAPER_CONTENT_CHARS = 20_000;
export const MAX_LOCAL_HISTORY = 15;

export function safeGetStorageItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorageItem(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorageItem(key: string): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage access errors in restricted environments
  }
}

function isNonEmptyString(val: unknown, maxLen: number): val is string {
  return typeof val === 'string' && val.trim().length > 0 && val.length <= maxLen;
}

function asBoundedString(val: unknown, maxLen: number): string {
  return typeof val === 'string' ? val.slice(0, maxLen) : '';
}

function validatePaper(raw: unknown): AppPaper | null {
  if (!isPlainObject(raw)) return null;
  if (
    !isNonEmptyString(raw.id, 128) ||
    !isNonEmptyString(raw.subject, 200) ||
    !isNonEmptyString(raw.fileName, 255) ||
    !isNonEmptyString(raw.uploadDate, 64) ||
    typeof raw.content !== 'string' ||
    raw.content.length === 0
  ) {
    return null;
  }
  if (Number.isNaN(Date.parse(raw.uploadDate))) {
    return null;
  }

  return {
    id: raw.id.trim(),
    subject: raw.subject.trim(),
    board: asBoundedString(raw.board, 200),
    academicYear: asBoundedString(raw.academicYear, 64),
    fieldOfStudy: asBoundedString(raw.fieldOfStudy, 200),
    fileName: raw.fileName.trim(),
    uploadDate: raw.uploadDate,
    content: raw.content.slice(0, MAX_LOCAL_PAPER_CONTENT_CHARS),
  };
}

export function loadValidatedPapers(): AppPaper[] {
  const raw = safeGetStorageItem(STORAGE_KEYS.papers);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      safeRemoveStorageItem(STORAGE_KEYS.papers);
      return [];
    }

    const validated: AppPaper[] = [];
    for (const item of parsed) {
      const paper = validatePaper(item);
      if (paper) {
        validated.push(paper);
        if (validated.length >= MAX_LOCAL_PAPERS) break;
      }
    }

    if (validated.length !== parsed.length) {
      saveValidatedPapers(validated);
    }

    return validated;
  } catch {
    safeRemoveStorageItem(STORAGE_KEYS.papers);
    return [];
  }
}

export function saveValidatedPapers(papers: AppPaper[]): AppPaper[] {
  const normalized = papers
    .map((p) => validatePaper(p))
    .filter((p): p is AppPaper => p !== null)
    .slice(0, MAX_LOCAL_PAPERS);

  for (let count = normalized.length; count >= 0; count--) {
    const subset = normalized.slice(0, count);
    if (safeSetStorageItem(STORAGE_KEYS.papers, JSON.stringify(subset))) {
      return subset;
    }
  }

  return [];
}

function validateHistoryEntry(raw: unknown): HistoryEntry | null {
  if (!isPlainObject(raw)) return null;
  if (!isNonEmptyString(raw.id, 128) || !isNonEmptyString(raw.timestamp, 64)) {
    return null;
  }
  if (Number.isNaN(Date.parse(raw.timestamp))) {
    return null;
  }

  try {
    const inputs = validateHistoryInputs(raw.inputs);
    const result = validateAnalysisResult(raw.result);
    return {
      id: raw.id.trim(),
      timestamp: raw.timestamp,
      inputs,
      result,
    };
  } catch {
    return null;
  }
}

export function loadValidatedHistory(): HistoryEntry[] {
  const raw = safeGetStorageItem(STORAGE_KEYS.history);
  if (!raw) return [];

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      safeRemoveStorageItem(STORAGE_KEYS.history);
      return [];
    }

    const validated: HistoryEntry[] = [];
    for (const item of parsed) {
      const entry = validateHistoryEntry(item);
      if (entry) {
        validated.push(entry);
        if (validated.length >= MAX_LOCAL_HISTORY) break;
      }
    }

    if (validated.length !== parsed.length) {
      saveValidatedHistory(validated);
    }

    return validated;
  } catch {
    safeRemoveStorageItem(STORAGE_KEYS.history);
    return [];
  }
}

export function saveValidatedHistory(entries: HistoryEntry[]): HistoryEntry[] {
  const normalized = entries
    .map((e) => validateHistoryEntry(e))
    .filter((e): e is HistoryEntry => e !== null)
    .slice(0, MAX_LOCAL_HISTORY);

  for (let count = normalized.length; count >= 0; count--) {
    const subset = normalized.slice(0, count);
    if (safeSetStorageItem(STORAGE_KEYS.history, JSON.stringify(subset))) {
      return subset;
    }
  }

  return [];
}
