export interface QuizQuestion {
    question: string;
    options: string[];
    correctAnswer: string;
    explanation: string;
}

export interface PaperAnalysis {
    title: string;
    summary: string;
    keyInsights: string[];
    methodology?: string;
    results?: string;
    conclusions?: string;
    limitations?: string[];
    fieldOfStudy?: string;
    quiz: QuizQuestion[];
}
