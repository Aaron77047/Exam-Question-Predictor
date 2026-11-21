import type { AnalysisResult } from '../types';
import { auth } from '../firebase';
import { validateAnalysisResult } from '../utils/validateAnalysisResult';

export interface AnalyzeRequestParams {
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  analysisFocus: string;
  questionPapers: string;
}

export class AuthRequiredError extends Error {
  constructor(message = 'Please sign in with Google to analyze exam papers.') {
    super(message);
    this.name = 'AuthRequiredError';
  }
}

const REQUEST_TIMEOUT_MS = 60_000;

export async function analyzeQuestionPapers(
  params: AnalyzeRequestParams,
  externalSignal?: AbortSignal
): Promise<AnalysisResult> {
  const user = auth.currentUser;
  if (!user) {
    throw new AuthRequiredError();
  }

  let idToken: string;
  try {
    idToken = await user.getIdToken();
  } catch {
    throw new AuthRequiredError(
      'Your sign-in session could not be verified. Please sign in again.'
    );
  }

  const controller = new AbortController();
  let timedOut = false;
  const timeoutId = window.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      window.clearTimeout(timeoutId);
      throw new Error('Analysis request was cancelled.');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  let response: Response;
  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify(params),
      signal: controller.signal,
    });
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error(
        timedOut
          ? 'The analysis request timed out. Please try again with fewer papers.'
          : 'Analysis request was cancelled.'
      );
    }
    throw new Error('Network error while contacting the analysis service. Please try again.');
  } finally {
    window.clearTimeout(timeoutId);
    externalSignal?.removeEventListener('abort', onExternalAbort);
  }

  if (!response.ok) {
    let errorMessage = 'Failed to analyze the papers. Please try again.';
    try {
      const errorData = (await response.json()) as { error?: unknown };
      if (typeof errorData?.error === 'string' && errorData.error.trim()) {
        errorMessage = errorData.error;
      }
    } catch {
      // Response was not JSON; keep safe generic fallback
    }
    throw new Error(errorMessage);
  }

  const data: unknown = await response.json();
  return validateAnalysisResult(data);
}
