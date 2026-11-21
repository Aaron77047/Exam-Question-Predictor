
export interface YearlyFrequency {
  year: string;
  count: number;
}

export interface KeyTopic {
  topic: string;
  frequency: number;
  trend: 'Increasing' | 'Stable' | 'Decreasing';
  yearlyFrequency: YearlyFrequency[];
}

export interface PredictedQuestion {
  question: string;
  topic: string;
  confidence: 'High' | 'Medium' | 'Low';
  probability: number; // 0-100
  reason: string;
  practiceQuestion: string;
}

export interface QuestionPattern {
  pattern: string;
  percentage: number;
  description: string;
}

export interface SyllabusCoverage {
  completedPercentage: number;
  rarelyAskedPercentage: number;
  neverAskedPercentage: number;
  highProbabilityTopics: string[];
}

export interface StudyTask {
  day: number;
  topic: string;
  tasks: string[];
  priority: 'High' | 'Medium' | 'Low';
}

export interface ExamBlueprint {
  sections: {
    name: string;
    focus: string;
    weightage: string;
  }[];
  prediction: string;
}

export interface AnalysisResult {
  summary: string;
  keyTopics: KeyTopic[];
  predictedQuestions: PredictedQuestion[];
  difficultyTrend: 'Easy' | 'Moderate' | 'Increasing' | 'Unpredictable';
  difficultyHistory: { year: string; level: string }[];
  questionPatterns: QuestionPattern[];
  syllabusCoverage: SyllabusCoverage;
  studyPlan: StudyTask[];
  examBlueprint: ExamBlueprint;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  inputs: {
    subject: string;
    board: string;
    academicYear: string;
    fieldOfStudy: string;
    analysisFocus: string;
  };
  result: AnalysisResult;
}

export interface CommunityPaper {
  id: string;
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  content: string;
}

export interface AppPaper {
  id: string;
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  content: string;
  fileName: string;
  uploadDate: string;
}
