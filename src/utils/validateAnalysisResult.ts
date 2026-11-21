import type {
  AnalysisResult,
  ExamBlueprint,
  KeyTopic,
  PredictedQuestion,
  QuestionPattern,
  StudyTask,
  SyllabusCoverage,
} from '../types.ts';

export const MAX_AI_RESPONSE_CHARS = 500_000;

export const ANALYSIS_FOCUS_VALUES = [
  'Comprehensive',
  'Topic-wise Analysis',
  'Year-wise Trend Analysis',
  'Subject-specific Deep Dive',
  'Difficulty Pattern Analysis',
] as const;

export const TREND_VALUES = ['Increasing', 'Stable', 'Decreasing'] as const;
export const CONFIDENCE_VALUES = ['High', 'Medium', 'Low'] as const;
export const DIFFICULTY_TREND_VALUES = [
  'Easy',
  'Moderate',
  'Increasing',
  'Unpredictable',
] as const;

export const REQUEST_LIMITS = {
  maxSubjectLength: 120,
  maxBoardLength: 120,
  maxAcademicYearLength: 40,
  maxFieldOfStudyLength: 120,
  maxQuestionPapersLength: 15_000,
  maxTotalInputLength: 16_000,
} as const;

export const OUTPUT_LIMITS = {
  maxSummaryLength: 5_000,
  maxKeyTopics: 50,
  maxYearlyFrequency: 50,
  maxPredictedQuestions: 50,
  maxDifficultyHistory: 50,
  maxQuestionPatterns: 30,
  maxHighProbabilityTopics: 50,
  maxStudyPlanDays: 60,
  maxTasksPerDay: 20,
  maxBlueprintSections: 20,
  maxShortString: 150,
  maxTopicString: 300,
  maxLongString: 2_000,
  maxPredictionString: 3_000,
} as const;

export class AIValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AIValidationError';
  }
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertString(
  value: unknown,
  field: string,
  minLen: number,
  maxLen: number
): string {
  if (typeof value !== 'string') {
    throw new AIValidationError(`Invalid ${field}: expected string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length < minLen || trimmed.length > maxLen) {
    throw new AIValidationError(
      `Invalid ${field}: length must be between ${minLen} and ${maxLen}.`
    );
  }
  return trimmed;
}

function assertNumberInRange(
  value: unknown,
  field: string,
  min: number,
  max: number,
  integerOnly = false
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new AIValidationError(`Invalid ${field}: expected finite number.`);
  }
  if (integerOnly && !Number.isInteger(value)) {
    throw new AIValidationError(`Invalid ${field}: expected integer.`);
  }
  if (value < min || value > max) {
    throw new AIValidationError(
      `Invalid ${field}: value must be between ${min} and ${max}.`
    );
  }
  return value;
}

function assertEnum<T extends readonly string[]>(
  value: unknown,
  field: string,
  allowed: T
): T[number] {
  if (typeof value !== 'string' || !allowed.includes(value)) {
    throw new AIValidationError(`Invalid ${field}: unsupported enum value.`);
  }
  return value as T[number];
}

function assertArray<T>(
  value: unknown,
  field: string,
  maxItems: number,
  mapper: (item: unknown, index: number) => T
): T[] {
  if (!Array.isArray(value)) {
    throw new AIValidationError(`Invalid ${field}: expected array.`);
  }
  if (value.length > maxItems) {
    throw new AIValidationError(
      `Invalid ${field}: exceeds maximum length of ${maxItems}.`
    );
  }
  return value.map((item, idx) => mapper(item, idx));
}

export function validateAnalysisResult(raw: unknown): AnalysisResult {
  if (!isPlainObject(raw)) {
    throw new AIValidationError('AI response must be a JSON object.');
  }

  const summary = assertString(
    raw.summary,
    'summary',
    1,
    OUTPUT_LIMITS.maxSummaryLength
  );

  const keyTopics: KeyTopic[] = assertArray(
    raw.keyTopics,
    'keyTopics',
    OUTPUT_LIMITS.maxKeyTopics,
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new AIValidationError(`Invalid keyTopics[${idx}]: expected object.`);
      }
      return {
        topic: assertString(
          item.topic,
          `keyTopics[${idx}].topic`,
          1,
          OUTPUT_LIMITS.maxTopicString
        ),
        frequency: assertNumberInRange(
          item.frequency,
          `keyTopics[${idx}].frequency`,
          0,
          10_000,
          true
        ),
        trend: assertEnum(item.trend, `keyTopics[${idx}].trend`, TREND_VALUES),
        yearlyFrequency: assertArray(
          item.yearlyFrequency,
          `keyTopics[${idx}].yearlyFrequency`,
          OUTPUT_LIMITS.maxYearlyFrequency,
          (yf, yfIdx) => {
            if (!isPlainObject(yf)) {
              throw new AIValidationError(
                `Invalid keyTopics[${idx}].yearlyFrequency[${yfIdx}]: expected object.`
              );
            }
            return {
              year: assertString(
                yf.year,
                `keyTopics[${idx}].yearlyFrequency[${yfIdx}].year`,
                1,
                32
              ),
              count: assertNumberInRange(
                yf.count,
                `keyTopics[${idx}].yearlyFrequency[${yfIdx}].count`,
                0,
                10_000,
                true
              ),
            };
          }
        ),
      };
    }
  );

  const predictedQuestions: PredictedQuestion[] = assertArray(
    raw.predictedQuestions,
    'predictedQuestions',
    OUTPUT_LIMITS.maxPredictedQuestions,
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new AIValidationError(
          `Invalid predictedQuestions[${idx}]: expected object.`
        );
      }
      return {
        question: assertString(
          item.question,
          `predictedQuestions[${idx}].question`,
          1,
          OUTPUT_LIMITS.maxLongString
        ),
        topic: assertString(
          item.topic,
          `predictedQuestions[${idx}].topic`,
          1,
          OUTPUT_LIMITS.maxTopicString
        ),
        confidence: assertEnum(
          item.confidence,
          `predictedQuestions[${idx}].confidence`,
          CONFIDENCE_VALUES
        ),
        probability: assertNumberInRange(
          item.probability,
          `predictedQuestions[${idx}].probability`,
          0,
          100
        ),
        reason: assertString(
          item.reason,
          `predictedQuestions[${idx}].reason`,
          1,
          OUTPUT_LIMITS.maxLongString
        ),
        practiceQuestion: assertString(
          item.practiceQuestion,
          `predictedQuestions[${idx}].practiceQuestion`,
          0,
          OUTPUT_LIMITS.maxLongString
        ),
      };
    }
  );

  const difficultyTrend = assertEnum(
    raw.difficultyTrend,
    'difficultyTrend',
    DIFFICULTY_TREND_VALUES
  );

  const difficultyHistory = assertArray(
    raw.difficultyHistory,
    'difficultyHistory',
    OUTPUT_LIMITS.maxDifficultyHistory,
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new AIValidationError(
          `Invalid difficultyHistory[${idx}]: expected object.`
        );
      }
      return {
        year: assertString(item.year, `difficultyHistory[${idx}].year`, 1, 32),
        level: assertString(
          item.level,
          `difficultyHistory[${idx}].level`,
          1,
          64
        ),
      };
    }
  );

  const questionPatterns: QuestionPattern[] = assertArray(
    raw.questionPatterns,
    'questionPatterns',
    OUTPUT_LIMITS.maxQuestionPatterns,
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new AIValidationError(
          `Invalid questionPatterns[${idx}]: expected object.`
        );
      }
      return {
        pattern: assertString(
          item.pattern,
          `questionPatterns[${idx}].pattern`,
          1,
          OUTPUT_LIMITS.maxShortString
        ),
        percentage: assertNumberInRange(
          item.percentage,
          `questionPatterns[${idx}].percentage`,
          0,
          100
        ),
        description: assertString(
          item.description,
          `questionPatterns[${idx}].description`,
          0,
          OUTPUT_LIMITS.maxLongString
        ),
      };
    }
  );

  if (!isPlainObject(raw.syllabusCoverage)) {
    throw new AIValidationError('Invalid syllabusCoverage: expected object.');
  }
  const syllabusCoverage: SyllabusCoverage = {
    completedPercentage: assertNumberInRange(
      raw.syllabusCoverage.completedPercentage,
      'syllabusCoverage.completedPercentage',
      0,
      100
    ),
    rarelyAskedPercentage: assertNumberInRange(
      raw.syllabusCoverage.rarelyAskedPercentage,
      'syllabusCoverage.rarelyAskedPercentage',
      0,
      100
    ),
    neverAskedPercentage: assertNumberInRange(
      raw.syllabusCoverage.neverAskedPercentage,
      'syllabusCoverage.neverAskedPercentage',
      0,
      100
    ),
    highProbabilityTopics: assertArray(
      raw.syllabusCoverage.highProbabilityTopics,
      'syllabusCoverage.highProbabilityTopics',
      OUTPUT_LIMITS.maxHighProbabilityTopics,
      (topic, idx) =>
        assertString(
          topic,
          `syllabusCoverage.highProbabilityTopics[${idx}]`,
          1,
          OUTPUT_LIMITS.maxTopicString
        )
    ),
  };

  const studyPlan: StudyTask[] = assertArray(
    raw.studyPlan,
    'studyPlan',
    OUTPUT_LIMITS.maxStudyPlanDays,
    (item, idx) => {
      if (!isPlainObject(item)) {
        throw new AIValidationError(`Invalid studyPlan[${idx}]: expected object.`);
      }
      return {
        day: assertNumberInRange(
          item.day,
          `studyPlan[${idx}].day`,
          1,
          365,
          true
        ),
        topic: assertString(
          item.topic,
          `studyPlan[${idx}].topic`,
          1,
          OUTPUT_LIMITS.maxTopicString
        ),
        tasks: assertArray(
          item.tasks,
          `studyPlan[${idx}].tasks`,
          OUTPUT_LIMITS.maxTasksPerDay,
          (task, tIdx) =>
            assertString(task, `studyPlan[${idx}].tasks[${tIdx}]`, 1, 500)
        ),
        priority: assertEnum(
          item.priority,
          `studyPlan[${idx}].priority`,
          CONFIDENCE_VALUES
        ),
      };
    }
  );

  if (!isPlainObject(raw.examBlueprint)) {
    throw new AIValidationError('Invalid examBlueprint: expected object.');
  }
  const examBlueprint: ExamBlueprint = {
    sections: assertArray(
      raw.examBlueprint.sections,
      'examBlueprint.sections',
      OUTPUT_LIMITS.maxBlueprintSections,
      (sec, idx) => {
        if (!isPlainObject(sec)) {
          throw new AIValidationError(
            `Invalid examBlueprint.sections[${idx}]: expected object.`
          );
        }
        return {
          name: assertString(
            sec.name,
            `examBlueprint.sections[${idx}].name`,
            1,
            200
          ),
          focus: assertString(
            sec.focus,
            `examBlueprint.sections[${idx}].focus`,
            0,
            500
          ),
          weightage: assertString(
            sec.weightage,
            `examBlueprint.sections[${idx}].weightage`,
            0,
            100
          ),
        };
      }
    ),
    prediction: assertString(
      raw.examBlueprint.prediction,
      'examBlueprint.prediction',
      0,
      OUTPUT_LIMITS.maxPredictionString
    ),
  };

  return {
    summary,
    keyTopics,
    predictedQuestions,
    difficultyTrend,
    difficultyHistory,
    questionPatterns,
    syllabusCoverage,
    studyPlan,
    examBlueprint,
  };
}

export interface ValidatedHistoryInputs {
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  analysisFocus: string;
}

export function validateHistoryInputs(raw: unknown): ValidatedHistoryInputs {
  if (!isPlainObject(raw)) {
    throw new AIValidationError('Invalid inputs: expected object.');
  }

  const subject = assertString(
    raw.subject,
    'inputs.subject',
    1,
    REQUEST_LIMITS.maxSubjectLength
  );
  const board =
    raw.board === undefined
      ? ''
      : assertString(raw.board, 'inputs.board', 0, REQUEST_LIMITS.maxBoardLength);
  const academicYear =
    raw.academicYear === undefined
      ? ''
      : assertString(
          raw.academicYear,
          'inputs.academicYear',
          0,
          REQUEST_LIMITS.maxAcademicYearLength
        );
  const fieldOfStudy =
    raw.fieldOfStudy === undefined
      ? ''
      : assertString(
          raw.fieldOfStudy,
          'inputs.fieldOfStudy',
          0,
          REQUEST_LIMITS.maxFieldOfStudyLength
        );
  const analysisFocus = assertEnum(
    raw.analysisFocus,
    'inputs.analysisFocus',
    ANALYSIS_FOCUS_VALUES
  );

  return { subject, board, academicYear, fieldOfStudy, analysisFocus };
}
