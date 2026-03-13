import type { AnalysisResult } from '../types';

interface AnalysisParams {
    subject: string;
    board: string;
    academicYear: string;
    fieldOfStudy: string;
    analysisFocus: string;
    questionPapers: string;
}

export async function analyzeQuestionPapers(params: AnalysisParams): Promise<AnalysisResult> {
    const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(params),
    });

    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to analyze the papers.");
    }

    return await response.json();
}
