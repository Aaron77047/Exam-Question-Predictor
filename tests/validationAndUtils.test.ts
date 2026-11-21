import { describe, expect, it } from 'vitest';
import { extractJSON } from '../src/utils/extractJSON';
import { retry, isTransientError } from '../src/utils/retry';
import {
  AIValidationError,
  MAX_AI_RESPONSE_CHARS,
  validateAnalysisResult,
} from '../src/utils/validateAnalysisResult';

function makeValidResult() {
  return {
    summary: 'Topics repeat consistently across years.',
    keyTopics: [
      {
        topic: 'Dynamic Programming',
        frequency: 4,
        trend: 'Increasing',
        yearlyFrequency: [{ year: '2024', count: 2 }],
      },
    ],
    predictedQuestions: [
      {
        question: 'Solve the 0/1 knapsack problem using DP.',
        topic: 'Dynamic Programming',
        confidence: 'High',
        probability: 85,
        reason: 'Asked in 4 consecutive papers.',
        practiceQuestion: 'Find LCS of two strings using tabulation.',
      },
    ],
    difficultyTrend: 'Increasing',
    difficultyHistory: [{ year: '2024', level: 'Hard' }],
    questionPatterns: [
      {
        pattern: 'Problem Solving',
        percentage: 70,
        description: 'Algorithm design questions.',
      },
    ],
    syllabusCoverage: {
      completedPercentage: 75,
      rarelyAskedPercentage: 15,
      neverAskedPercentage: 10,
      highProbabilityTopics: ['Dynamic Programming'],
    },
    studyPlan: [
      {
        day: 1,
        topic: 'Dynamic Programming',
        tasks: ['Solve knapsack variants'],
        priority: 'High',
      },
    ],
    examBlueprint: {
      sections: [
        { name: 'Part A', focus: 'Algorithms', weightage: '50%' },
      ],
      prediction: 'Heavy focus on DP and Graph algorithms.',
    },
  };
}

describe('extractJSON', () => {
  it('extracts JSON wrapped in markdown fences and extra text', () => {
    const raw = 'Here is the result:\n```json\n{"summary":"ok","count":2}\n```\n';
    expect(extractJSON(raw)).toEqual({ summary: 'ok', count: 2 });
  });

  it('rejects missing, empty, or non-object JSON responses', () => {
    expect(() => extractJSON(undefined)).toThrow();
    expect(() => extractJSON('')).toThrow();
    expect(() => extractJSON('plain text with no json')).toThrow();
    expect(() => extractJSON('[1, 2, 3]')).toThrow();
  });

  it('rejects oversized AI responses before parsing', () => {
    const oversized = `{"summary":"${'a'.repeat(MAX_AI_RESPONSE_CHARS)}"}`;
    expect(() => extractJSON(oversized)).toThrow(/maximum allowed size/i);
  });
});

describe('validateAnalysisResult', () => {
  it('accepts valid schema and strips unexpected extra keys', () => {
    const input = {
      ...makeValidResult(),
      unexpectedExtra: 'should be stripped',
    };
    const validated = validateAnalysisResult(input);
    expect(validated.summary).toBe(input.summary);
    expect('unexpectedExtra' in validated).toBe(false);
  });

  it('rejects invalid enums, out-of-range numbers, and oversized arrays', () => {
    const badEnum = { ...makeValidResult(), difficultyTrend: 'Impossible' };
    expect(() => validateAnalysisResult(badEnum)).toThrow(AIValidationError);

    const badProb = makeValidResult();
    badProb.predictedQuestions[0].probability = 150;
    expect(() => validateAnalysisResult(badProb)).toThrow(AIValidationError);

    const tooManyTopics = makeValidResult();
    tooManyTopics.keyTopics = Array.from({ length: 51 }, (_, idx) => ({
      topic: `Topic ${idx}`,
      frequency: 1,
      trend: 'Stable' as const,
      yearlyFrequency: [],
    }));
    expect(() => validateAnalysisResult(tooManyTopics)).toThrow(AIValidationError);
  });
});

describe('retry utility', () => {
  it('retries transient errors with exponential backoff up to the limit', async () => {
    let attempts = 0;
    const delays: number[] = [];

    const result = await retry(
      async () => {
        attempts += 1;
        if (attempts < 3) {
          const err = new Error('Service Unavailable') as Error & { status: number };
          err.status = 503;
          throw err;
        }
        return 'ok';
      },
      {
        retries: 3,
        baseDelayMs: 50,
        maxDelayMs: 500,
        jitter: false,
        sleep: async (ms) => {
          delays.push(ms);
        },
      }
    );

    expect(result).toBe('ok');
    expect(attempts).toBe(3);
    expect(delays).toEqual([50, 100]);
  });

  it('does not retry non-transient client, auth, quota, or validation errors', async () => {
    for (const status of [400, 401, 403, 404, 429]) {
      let calls = 0;
      await expect(
        retry(
          async () => {
            calls += 1;
            const err = new Error('Client failure') as Error & { status: number };
            err.status = status;
            throw err;
          },
          { retries: 3, sleep: async () => {} }
        )
      ).rejects.toThrow();
      expect(calls).toBe(1);
    }

    expect(isTransientError(new AIValidationError('bad schema'))).toBe(false);
    expect(isTransientError(new SyntaxError('bad json'))).toBe(false);
  });
});
