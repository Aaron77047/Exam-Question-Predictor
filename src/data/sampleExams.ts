export interface SampleExamPreset {
  id: string;
  name: string;
  subject: string;
  board: string;
  academicYear: string;
  fieldOfStudy: string;
  analysisFocus: string;
  description: string;
  paperContent: string;
}

/**
 * All presets and demo templates have been completely wiped per user instruction.
 * Database begins in a pristine, empty state.
 */
export const SAMPLE_EXAMS: SampleExamPreset[] = [];

/**
 * Utility to completely clear all persistent local storage and database entries.
 */
export const clearAllDatabaseData = (): void => {
  try {
    const keysToRemove = [
      'analysisHistory',
      'myPapers',
      'communityPapers',
      'exam_analysis_history',
      'uploaded_papers',
      'community_exam_papers',
      'my_saved_papers',
    ];
    keysToRemove.forEach((key) => {
      localStorage.removeItem(key);
    });
    console.log('Exam Predictor database cleared successfully.');
  } catch (error) {
    console.error('Error clearing database storage:', error);
  }
};
