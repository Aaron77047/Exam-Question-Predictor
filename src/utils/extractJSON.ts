import { MAX_AI_RESPONSE_CHARS, isPlainObject } from './validateAnalysisResult.ts';

/**
 * Finds the first balanced JSON object substring without using greedy backtracking regexes.
 */
function findBalancedJsonObject(input: string): string | null {
  const start = input.indexOf('{');
  if (start === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < input.length; i++) {
    const ch = input[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return input.slice(start, i + 1);
      }
    }
  }

  return null;
}

/**
 * Safely extracts and parses a JSON object from an AI response string.
 */
export function extractJSON(text: string | undefined | null): Record<string, unknown> {
  if (typeof text !== 'string') {
    throw new Error('AI response is missing text content');
  }

  if (text.length > MAX_AI_RESPONSE_CHARS) {
    throw new Error('AI response exceeds maximum allowed size');
  }

  const trimmed = text.trim();
  if (!trimmed) {
    throw new Error('No JSON found in AI response');
  }

  // Strip surrounding markdown code fences if present
  const withoutFences = trimmed
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  // Try direct parse first
  try {
    const directParsed: unknown = JSON.parse(withoutFences);
    if (isPlainObject(directParsed)) {
      return directParsed;
    }
  } catch {
    // Fall back to balanced object extraction
  }

  const extracted = findBalancedJsonObject(withoutFences);
  if (!extracted) {
    throw new Error('No JSON found in AI response');
  }

  try {
    const parsed: unknown = JSON.parse(extracted);
    if (!isPlainObject(parsed)) {
      throw new Error('AI response JSON root must be an object');
    }
    return parsed;
  } catch {
    throw new Error('Invalid JSON format in AI response');
  }
}
