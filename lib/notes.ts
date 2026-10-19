import type { PaperAnalysis } from "@/types";

/** Builds a Markdown study sheet the user can download and keep. */
export function toStudyNotes(a: PaperAnalysis): string {
    const lines: string[] = [
        `# ${a.title}`,
        a.authors ? `_${a.authors}_ · ${a.fieldOfStudy}` : `_${a.fieldOfStudy}_`,
        "",
        `> ${a.tldr}`,
        "",
        "## The problem",
        a.problem,
        "",
        "## Summary",
        a.summary,
        "",
        "## Explained simply",
        a.eli5,
        "",
        "## Key insights",
        ...a.keyInsights.map((k) => `- ${k}`),
        "",
    ];
    if (a.keyNumbers.length) lines.push("## Key numbers", ...a.keyNumbers.map((k) => `- **${k.value}** — ${k.label}`), "");
    if (a.methodSteps.length) lines.push("## How it works", ...a.methodSteps.map((s, i) => `${i + 1}. **${s.title}** — ${s.detail}`), "");
    lines.push("## Methodology", a.methodology, "", "## Results", a.results, "", "## Conclusions", a.conclusions, "");
    if (a.limitations.length) lines.push("## Limitations", ...a.limitations.map((l) => `- ${l}`), "");
    if (a.story.length) lines.push("## The story", ...a.story.flatMap((c) => [`### ${c.heading}`, c.text, ""]));
    if (a.glossary.length) lines.push("## Glossary", ...a.glossary.map((g) => `- **${g.term}**: ${g.definition}`), "");
    if (a.quiz.length) {
        lines.push("## Self-test");
        a.quiz.forEach((q, i) => {
            lines.push(`${i + 1}. ${q.question}`, ...q.options.map((o, j) => `   ${String.fromCharCode(65 + j)}. ${o}`));
            lines.push(`   - Answer: **${String.fromCharCode(65 + q.correctIndex)}** — ${q.explanation}`, "");
        });
    }
    return lines.join("\n");
}

export function downloadText(filename: string, text: string) {
    const blob = new Blob([text], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}
