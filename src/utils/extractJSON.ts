/**
 * Safely extracts JSON from a string that might contain markdown or other text.
 */
export function extractJSON(text: string) {
  const match = text.match(/\{[\s\S]*\}/);

  if (!match) {
    throw new Error("No JSON found in AI response");
  }

  try {
    return JSON.parse(match[0]);
  } catch (e) {
    console.error("Failed to parse extracted JSON:", e);
    throw new Error("Invalid JSON format in AI response");
  }
}
