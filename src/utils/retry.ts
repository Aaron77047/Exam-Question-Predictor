export interface RetryOptions {
  retries?: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  jitter?: boolean;
  shouldRetry?: (error: unknown) => boolean;
  sleep?: (ms: number) => Promise<void>;
}

const TRANSIENT_HTTP_STATUSES = new Set([408, 500, 502, 503, 504]);
const NON_RETRYABLE_HTTP_STATUSES = new Set([400, 401, 403, 404, 422, 429]);
const TRANSIENT_CODES = new Set([
  'ECONNRESET',
  'ETIMEDOUT',
  'ENOTFOUND',
  'EAI_AGAIN',
  'ECONNABORTED',
  'UND_ERR_CONNECT_TIMEOUT',
  'UNAVAILABLE',
  'DEADLINE_EXCEEDED',
]);

function extractHttpStatus(error: unknown): number | undefined {
  if (!error || typeof error !== 'object') return undefined;
  const errObj = error as Record<string, unknown>;
  for (const key of ['status', 'statusCode', 'code']) {
    if (typeof errObj[key] === 'number') {
      return errObj[key] as number;
    }
  }
  if (errObj.error && typeof errObj.error === 'object') {
    const nested = errObj.error as Record<string, unknown>;
    if (typeof nested.code === 'number') return nested.code;
    if (typeof nested.status === 'number') return nested.status;
  }
  return undefined;
}

export function isTransientError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  if (error instanceof SyntaxError || error instanceof TypeError) {
    // Node fetch network TypeError ('fetch failed') can be transient, otherwise TypeError is a bug
    const msg = error.message.toLowerCase();
    return msg.includes('fetch failed') || msg.includes('network');
  }

  const errObj = error as Record<string, unknown>;
  const name = typeof errObj.name === 'string' ? errObj.name : '';
  if (name === 'AIValidationError' || name === 'ValidationError') {
    return false;
  }

  const status = extractHttpStatus(error);
  if (status !== undefined) {
    if (NON_RETRYABLE_HTTP_STATUSES.has(status)) return false;
    if (TRANSIENT_HTTP_STATUSES.has(status)) return true;
  }

  const code = typeof errObj.code === 'string' ? errObj.code.toUpperCase() : '';
  if (TRANSIENT_CODES.has(code)) return true;

  const message =
    typeof errObj.message === 'string' ? errObj.message.toUpperCase() : '';
  if (
    message.includes('API_KEY_INVALID') ||
    message.includes('INVALID_ARGUMENT') ||
    message.includes('PERMISSION_DENIED') ||
    message.includes('RESOURCE_EXHAUSTED') ||
    message.includes('QUOTA') ||
    message.includes('UNAUTHENTICATED')
  ) {
    return false;
  }

  return (
    message.includes('ECONNRESET') ||
    message.includes('ETIMEDOUT') ||
    message.includes('UNAVAILABLE') ||
    message.includes('SERVICE UNAVAILABLE') ||
    message.includes('GATEWAY TIMEOUT') ||
    message.includes('INTERNAL SERVER ERROR')
  );
}

const defaultSleep = (ms: number) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Retries an asynchronous function on transient failures using bounded exponential backoff.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  retriesOrOptions: number | RetryOptions = {}
): Promise<T> {
  const options: RetryOptions =
    typeof retriesOrOptions === 'number'
      ? { retries: retriesOrOptions }
      : retriesOrOptions;

  const maxRetries = Math.max(0, Math.min(options.retries ?? 2, 5));
  const baseDelayMs = Math.max(10, options.baseDelayMs ?? 400);
  const maxDelayMs = Math.max(baseDelayMs, options.maxDelayMs ?? 4000);
  const useJitter = options.jitter ?? true;
  const shouldRetry = options.shouldRetry ?? isTransientError;
  const sleep = options.sleep ?? defaultSleep;

  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (error) {
      if (attempt >= maxRetries || !shouldRetry(error)) {
        throw error;
      }

      const exponentialDelay = Math.min(maxDelayMs, baseDelayMs * 2 ** attempt);
      const jitterOffset = useJitter
        ? Math.floor(Math.random() * Math.max(1, Math.floor(exponentialDelay * 0.25)))
        : 0;
      const delayMs = Math.min(maxDelayMs, exponentialDelay + jitterOffset);
      attempt += 1;
      await sleep(delayMs);
    }
  }
}
