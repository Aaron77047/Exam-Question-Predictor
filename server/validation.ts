import {
  ANALYSIS_FOCUS_VALUES,
  REQUEST_LIMITS,
  isPlainObject,
} from '../src/utils/validateAnalysisResult.ts';

export interface ValidatedAnalyzeRequest {
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  analysisFocus: (typeof ANALYSIS_FOCUS_VALUES)[number];
  questionPapers: string;
}

const ALLOWED_REQUEST_KEYS = new Set([
  'subject',
  'board',
  'academicYear',
  'fieldOfStudy',
  'analysisFocus',
  'questionPapers',
]);

export type RequestValidationResult =
  | { valid: true; data: ValidatedAnalyzeRequest }
  | { valid: false; error: string };

function readOptionalString(
  obj: Record<string, unknown>,
  key: string,
  maxLength: number,
  label: string
): { ok: true; value: string } | { ok: false; error: string } {
  const raw = obj[key];
  if (raw === undefined || raw === null) {
    return { ok: true, value: '' };
  }
  if (typeof raw !== 'string') {
    return { ok: false, error: `${label} must be a string.` };
  }
  const trimmed = raw.trim();
  if (trimmed.length > maxLength) {
    return {
      ok: false,
      error: `${label} must not exceed ${maxLength} characters.`,
    };
  }
  return { ok: true, value: trimmed };
}

export function validateAnalyzeRequest(body: unknown): RequestValidationResult {
  if (!isPlainObject(body)) {
    return { valid: false, error: 'Request body must be a JSON object.' };
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED_REQUEST_KEYS.has(key)) {
      return { valid: false, error: `Unsupported field: ${key}.` };
    }
  }

  if (typeof body.subject !== 'string') {
    return { valid: false, error: 'Subject is required.' };
  }
  const subject = body.subject.trim();
  if (subject.length === 0) {
    return { valid: false, error: 'Subject is required.' };
  }
  if (subject.length > REQUEST_LIMITS.maxSubjectLength) {
    return {
      valid: false,
      error: `Subject must not exceed ${REQUEST_LIMITS.maxSubjectLength} characters.`,
    };
  }

  const boardRes = readOptionalString(
    body,
    'board',
    REQUEST_LIMITS.maxBoardLength,
    'Board / University'
  );
  if ('error' in boardRes) return { valid: false, error: boardRes.error };

  const yearRes = readOptionalString(
    body,
    'academicYear',
    REQUEST_LIMITS.maxAcademicYearLength,
    'Academic Year'
  );
  if ('error' in yearRes) return { valid: false, error: yearRes.error };

  const fieldRes = readOptionalString(
    body,
    'fieldOfStudy',
    REQUEST_LIMITS.maxFieldOfStudyLength,
    'Field of Study'
  );
  if ('error' in fieldRes) return { valid: false, error: fieldRes.error };

  const rawFocus = body.analysisFocus ?? 'Comprehensive';
  if (
    typeof rawFocus !== 'string' ||
    !(ANALYSIS_FOCUS_VALUES as readonly string[]).includes(rawFocus)
  ) {
    return { valid: false, error: 'Invalid analysis focus selection.' };
  }
  const analysisFocus = rawFocus as (typeof ANALYSIS_FOCUS_VALUES)[number];

  if (typeof body.questionPapers !== 'string') {
    return { valid: false, error: 'Question papers text is required.' };
  }
  const questionPapers = body.questionPapers.trim();
  if (questionPapers.length === 0) {
    return { valid: false, error: 'Question papers text is required.' };
  }
  if (questionPapers.length > REQUEST_LIMITS.maxQuestionPapersLength) {
    return {
      valid: false,
      error: `Input too large. Please limit question papers to ${REQUEST_LIMITS.maxQuestionPapersLength} characters (roughly 3–5 papers).`,
    };
  }

  const totalLength =
    subject.length +
    boardRes.value.length +
    yearRes.value.length +
    fieldRes.value.length +
    analysisFocus.length +
    questionPapers.length;

  if (totalLength > REQUEST_LIMITS.maxTotalInputLength) {
    return {
      valid: false,
      error: `Total request input exceeds the ${REQUEST_LIMITS.maxTotalInputLength} character limit.`,
    };
  }

  return {
    valid: true,
    data: {
      subject,
      board: boardRes.value,
      academicYear: yearRes.value,
      fieldOfStudy: fieldRes.value,
      analysisFocus,
      questionPapers,
    },
  };
}
