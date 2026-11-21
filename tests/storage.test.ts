import { afterEach, describe, expect, it } from 'vitest';
import {
  loadValidatedHistory,
  loadValidatedPapers,
  MAX_LOCAL_HISTORY,
  MAX_LOCAL_PAPER_CONTENT_CHARS,
  MAX_LOCAL_PAPERS,
  saveValidatedHistory,
  saveValidatedPapers,
  STORAGE_KEYS,
} from '../src/utils/storage';

function installMockWindowStorage(options: {
  initial?: Record<string, string>;
  throwOnGet?: boolean;
  quotaLimitBytes?: number;
} = {}) {
  const store = new Map<string, string>(Object.entries(options.initial ?? {}));

  const mockLocalStorage = {
    getItem(key: string) {
      if (options.throwOnGet) {
        throw new DOMException('Blocked', 'SecurityError');
      }
      return store.get(key) ?? null;
    },
    setItem(key: string, value: string) {
      if (
        options.quotaLimitBytes !== undefined &&
        value.length > options.quotaLimitBytes
      ) {
        throw new DOMException('Quota exceeded', 'QuotaExceededError');
      }
      store.set(key, value);
    },
    removeItem(key: string) {
      store.delete(key);
    },
  };

  (globalThis as unknown as { window: { localStorage: typeof mockLocalStorage } }).window = {
    localStorage: mockLocalStorage,
  };

  return store;
}

const VALID_RESULT = {
  summary: 'Valid summary.',
  keyTopics: [],
  predictedQuestions: [],
  difficultyTrend: 'Moderate' as const,
  difficultyHistory: [],
  questionPatterns: [],
  syllabusCoverage: {
    completedPercentage: 50,
    rarelyAskedPercentage: 30,
    neverAskedPercentage: 20,
    highProbabilityTopics: [],
  },
  studyPlan: [],
  examBlueprint: { sections: [], prediction: 'Balanced' },
};

describe('resilient localStorage persistence', () => {
  afterEach(() => {
    delete (globalThis as unknown as { window?: unknown }).window;
  });

  it('recovers gracefully from corrupt or non-array localStorage JSON', () => {
    const store = installMockWindowStorage({
      initial: {
        [STORAGE_KEYS.papers]: '{corrupted-json',
        [STORAGE_KEYS.history]: '{"not":"an-array"}',
      },
    });

    expect(loadValidatedPapers()).toEqual([]);
    expect(store.has(STORAGE_KEYS.papers)).toBe(false);

    expect(loadValidatedHistory()).toEqual([]);
    expect(store.has(STORAGE_KEYS.history)).toBe(false);
  });

  it('filters invalid entries and enforces caps on papers and history', () => {
    const validPaper = {
      id: 'p1',
      subject: 'Algorithms',
      board: 'MIT',
      academicYear: '2024',
      fieldOfStudy: 'CS',
      fileName: 'exam.pdf',
      uploadDate: '2025-01-01T00:00:00.000Z',
      content: 'x'.repeat(MAX_LOCAL_PAPER_CONTENT_CHARS + 500),
    };
    const badPaper = { id: 'bad', subject: 123 };

    installMockWindowStorage({
      initial: {
        [STORAGE_KEYS.papers]: JSON.stringify([validPaper, badPaper]),
        [STORAGE_KEYS.history]: JSON.stringify([
          {
            id: 'h1',
            timestamp: '2025-01-01T00:00:00.000Z',
            inputs: {
              subject: 'Algorithms',
              board: 'MIT',
              academicYear: '2024',
              fieldOfStudy: 'CS',
              analysisFocus: 'Comprehensive',
            },
            result: VALID_RESULT,
          },
          { id: 'bad-entry', timestamp: 'not-a-date', inputs: {}, result: {} },
        ]),
      },
    });

    const papers = loadValidatedPapers();
    expect(papers).toHaveLength(1);
    expect(papers[0].content.length).toBe(MAX_LOCAL_PAPER_CONTENT_CHARS);

    const history = loadValidatedHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('h1');

    const manyPapers = Array.from({ length: MAX_LOCAL_PAPERS + 10 }, (_, idx) => ({
      ...validPaper,
      id: `p-${idx}`,
      content: 'Question text',
    }));
    expect(saveValidatedPapers(manyPapers)).toHaveLength(MAX_LOCAL_PAPERS);

    const manyHistory = Array.from({ length: MAX_LOCAL_HISTORY + 5 }, (_, idx) => ({
      id: `h-${idx}`,
      timestamp: '2025-01-01T00:00:00.000Z',
      inputs: {
        subject: 'Algorithms',
        board: 'MIT',
        academicYear: '2024',
        fieldOfStudy: 'CS',
        analysisFocus: 'Comprehensive',
      },
      result: VALID_RESULT,
    }));
    expect(saveValidatedHistory(manyHistory)).toHaveLength(MAX_LOCAL_HISTORY);
  });

  it('handles QuotaExceededError and SecurityError without throwing', () => {
    installMockWindowStorage({ quotaLimitBytes: 500 });
    const entry = {
      id: 'h1',
      timestamp: '2025-01-01T00:00:00.000Z',
      inputs: {
        subject: 'Algorithms',
        board: '',
        academicYear: '',
        fieldOfStudy: '',
        analysisFocus: 'Comprehensive',
      },
      result: VALID_RESULT,
    };
    expect(() => saveValidatedHistory([entry, { ...entry, id: 'h2' }])).not.toThrow();

    installMockWindowStorage({ throwOnGet: true });
    expect(loadValidatedPapers()).toEqual([]);
    expect(loadValidatedHistory()).toEqual([]);
  });
});
