export interface QuizQuestion {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    difficulty: "easy" | "medium" | "hard";
}

export interface KeyNumber {
    value: string;
    label: string;
}

export interface MethodStep {
    title: string;
    detail: string;
}

export interface ConceptBranch {
    label: string;
    children: string[];
}

export interface StoryChapter {
    heading: string;
    text: string;
}

export interface GlossaryTerm {
    term: string;
    definition: string;
}

export interface PaperAnalysis {
    title: string;
    authors?: string;
    fieldOfStudy: string;
    tldr: string;
    summary: string;
    eli5: string;
    problem: string;
    keyInsights: string[];
    keyNumbers: KeyNumber[];
    methodology: string;
    results: string;
    conclusions: string;
    limitations: string[];
    methodSteps: MethodStep[];
    conceptMap: { center: string; branches: ConceptBranch[] };
    story: StoryChapter[];
    glossary: GlossaryTerm[];
    quiz: QuizQuestion[];
}

/** Extra info the server attaches to every analysis. */
export interface AnalysisMeta {
    model: string;
    cached: boolean;
    charsExtracted: number;
    charsSent: number;
    pages?: number;
    ocrPages?: number;
}

export interface AnalyzeResponse {
    analysis: PaperAnalysis;
    meta: AnalysisMeta;
}
