import type { KeyTopic, PredictedQuestion, YearlyFrequency } from '../types';

export interface TrendAnalysisResult {
  topicsByFrequency: KeyTopic[];
  overallTrend: 'Increasing' | 'Stable' | 'Decreasing';
  avgProbabilityScore: number;
  highProbabilityCount: number;
  totalOccurrences: number;
  topTrendTopics: string[];
}

/**
 * Calculates topic momentum and trends across years
 */
export function calculateTopicTrends(
  topics: KeyTopic[]
): TrendAnalysisResult {
  if (!topics || topics.length === 0) {
    return {
      topicsByFrequency: [],
      overallTrend: 'Stable',
      avgProbabilityScore: 0,
      highProbabilityCount: 0,
      totalOccurrences: 0,
      topTrendTopics: [],
    };
  }

  // Sort topics by frequency descending
  const sorted = [...topics].sort((a, b) => b.frequency - a.frequency);

  const totalOccurrences = sorted.reduce((acc, t) => acc + (t.frequency || 0), 0);
  const increasingCount = sorted.filter(t => t.trend === 'Increasing').length;
  const decreasingCount = sorted.filter(t => t.trend === 'Decreasing').length;

  let overallTrend: 'Increasing' | 'Stable' | 'Decreasing' = 'Stable';
  if (increasingCount > decreasingCount && increasingCount >= sorted.length * 0.4) {
    overallTrend = 'Increasing';
  } else if (decreasingCount > increasingCount && decreasingCount >= sorted.length * 0.4) {
    overallTrend = 'Decreasing';
  }

  const topTrendTopics = sorted
    .filter(t => t.trend === 'Increasing')
    .slice(0, 3)
    .map(t => t.topic);

  return {
    topicsByFrequency: sorted,
    overallTrend,
    avgProbabilityScore: Math.round((sorted.reduce((acc, t) => acc + t.frequency, 0) / Math.max(1, sorted.length)) * 10) / 10,
    highProbabilityCount: sorted.filter(t => t.frequency >= 3).length,
    totalOccurrences,
    topTrendTopics,
  };
}

/**
 * Derives statistical confidence score (0-100%) for a predicted question
 */
export function calculatePredictionProbability(
  question: PredictedQuestion,
  topicContext?: KeyTopic
): { probability: number; label: 'High' | 'Medium' | 'Low' } {
  let score = 50;

  if (question.confidence === 'High') {
    score = 85;
  } else if (question.confidence === 'Medium') {
    score = 65;
  } else {
    score = 40;
  }

  if (topicContext) {
    if (topicContext.trend === 'Increasing') score += 10;
    if (topicContext.trend === 'Decreasing') score -= 10;
    if (topicContext.frequency >= 4) score += 5;
  }

  const clamped = Math.min(98, Math.max(25, score));
  const label: 'High' | 'Medium' | 'Low' =
    clamped >= 75 ? 'High' : clamped >= 55 ? 'Medium' : 'Low';

  return { probability: clamped, label };
}

/**
 * Aggregates frequency per year across all topics for timeline charts
 */
export function aggregateYearlyFrequencyTimeline(topics: KeyTopic[]): { year: string; [topic: string]: number | string }[] {
  if (!topics || topics.length === 0) return [];

  const yearMap: { [year: string]: { [topic: string]: number } } = {};
  const allYears = new Set<string>();

  topics.forEach((t) => {
    (t.yearlyFrequency || []).forEach((yf: YearlyFrequency) => {
      allYears.add(yf.year);
      if (!yearMap[yf.year]) {
        yearMap[yf.year] = {};
      }
      yearMap[yf.year][t.topic] = yf.count;
    });
  });

  const sortedYears = Array.from(allYears).sort();

  return sortedYears.map((year) => {
    const row: { year: string; [topic: string]: number | string } = { year };
    topics.forEach((t) => {
      row[t.topic] = yearMap[year]?.[t.topic] || 0;
    });
    return row;
  });
}
