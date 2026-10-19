import type { PaperAnalysis, QuizQuestion } from "@/types";

/* Models occasionally skip fields or use slightly different shapes.
   Coerce whatever came back into a PaperAnalysis the UI can always render. */

type Json = Record<string, unknown>;

const str = (v: unknown, fallback = ""): string =>
    typeof v === "string" ? v.trim() : typeof v === "number" ? String(v) : fallback;

const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);

const strList = (v: unknown, max = 12): string[] =>
    arr(v)
        .map((x) => (typeof x === "string" ? x : str((x as Json)?.text ?? (x as Json)?.label)))
        .filter(Boolean)
        .slice(0, max);

function quiz(v: unknown): QuizQuestion[] {
    return arr(v)
        .map((raw): QuizQuestion | null => {
            const q = raw as Json;
            const options = strList(q.options, 6);
            if (!str(q.question) || options.length < 2) return null;
            let correctIndex = typeof q.correctIndex === "number" ? q.correctIndex : -1;
            if (correctIndex < 0 || correctIndex >= options.length) {
                const answer = str(q.correctAnswer ?? q.answer);
                correctIndex = options.findIndex((o) => o === answer);
                if (correctIndex < 0 && /^[A-F]$/i.test(answer)) correctIndex = answer.toUpperCase().charCodeAt(0) - 65;
            }
            if (correctIndex < 0 || correctIndex >= options.length) return null;
            const d = str(q.difficulty).toLowerCase();
            return {
                question: str(q.question),
                options: options.map((o) => o.replace(/^[A-F][).:]\s+/, "")),
                correctIndex,
                explanation: str(q.explanation),
                difficulty: d === "easy" || d === "hard" ? d : "medium",
            };
        })
        .filter((q): q is QuizQuestion => q !== null);
}

export function normalizeAnalysis(input: unknown): PaperAnalysis {
    const j = (input ?? {}) as Json;
    const map = (j.conceptMap ?? {}) as Json;
    const summary = str(j.summary);

    return {
        title: str(j.title, "Untitled paper"),
        authors: str(j.authors) || undefined,
        fieldOfStudy: str(j.fieldOfStudy, "Research"),
        tldr: str(j.tldr) || summary.split(/(?<=\.)\s/)[0] || "",
        summary,
        eli5: str(j.eli5),
        problem: str(j.problem),
        keyInsights: strList(j.keyInsights, 8),
        keyNumbers: arr(j.keyNumbers)
            .map((k) => ({ value: str((k as Json).value), label: str((k as Json).label) }))
            .filter((k) => k.value && k.label)
            .slice(0, 4),
        methodology: str(j.methodology),
        results: str(j.results),
        conclusions: str(j.conclusions),
        limitations: strList(j.limitations, 6),
        methodSteps: arr(j.methodSteps)
            .map((s) => ({ title: str((s as Json).title), detail: str((s as Json).detail) }))
            .filter((s) => s.title)
            .slice(0, 7),
        conceptMap: {
            center: str(map.center, str(j.fieldOfStudy, "Core idea")),
            branches: arr(map.branches)
                .map((b) => ({ label: str((b as Json).label), children: strList((b as Json).children, 4) }))
                .filter((b) => b.label)
                .slice(0, 6),
        },
        story: arr(j.story)
            .map((c) => ({ heading: str((c as Json).heading ?? (c as Json).title), text: str((c as Json).text) }))
            .filter((c) => c.text)
            .slice(0, 7),
        glossary: arr(j.glossary)
            .map((g) => ({ term: str((g as Json).term), definition: str((g as Json).definition) }))
            .filter((g) => g.term && g.definition)
            .slice(0, 12),
        quiz: quiz(j.quiz).slice(0, 10),
    };
}

/** True when the core parts the UI depends on are present. */
export function isUsable(a: PaperAnalysis): boolean {
    return a.summary.length > 40 && a.keyInsights.length >= 2 && a.quiz.length >= 3;
}
