export interface AnalysisParams {
    subject: string;
    board: string;
    academicYear: string;
    fieldOfStudy: string;
    analysisFocus: string;
    questionPapers: string;
}

export function buildAnalysisPrompt(params: AnalysisParams) {
    const { subject, board, academicYear, fieldOfStudy, analysisFocus, questionPapers } = params;

    return `
        Analyze the following previous years’ examination question papers.

        OBJECTIVES:
        1. Identify frequently repeated questions and topics.
        2. Detect trends in question framing and difficulty.
        3. Predict the most likely questions or topics for the next exam.
        4. Assign a confidence level (High / Medium / Low) to each predicted question.
        
        ANALYSIS FOCUS:
        ${analysisFocus === 'Comprehensive' ? 'Provide a balanced, comprehensive analysis of all aspects.' : `Focus specifically on: ${analysisFocus}. Ensure the summary and predictions reflect this focus.`}

        STRICT RULES:
        - Output must be VALID JSON only.
        - Do not include markdown, headings, commentary, or any text outside the JSON object.
        - Match the output schema EXACTLY.

        Analysis Context:
        - Subject: ${subject}
        - Board / University: ${board || 'Not specified'}
        - Academic Year for Prediction: ${academicYear || 'Upcoming'}
        - Field of Study: ${fieldOfStudy || 'Not specified'}

        INPUT QUESTION PAPERS:
        The following section may contain multiple papers, separated by '--- End of Paper ---'.
        ---
        ${questionPapers}
        ---
    `;
}
