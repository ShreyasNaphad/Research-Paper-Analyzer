/**
 * Shrinks a paper's text to fit the model's token budget without losing whole sections.
 *
 * The free Groq tier allows ~8k tokens/minute per model, so we can only send ~18k chars.
 * Instead of keeping the first N chars (which drops results + conclusions of long papers),
 * we drop the references, split the text into sections and keep the start of every section,
 * giving more room to the parts that matter most for understanding.
 */

const HEADING_WEIGHTS: [RegExp, number][] = [
    [/abstract/i, 3],
    [/introduction|overview|motivation/i, 1.2],
    [/related work|background|prior work|literature/i, 0.35],
    [/method|approach|model|architecture|framework|design|proposed|algorithm/i, 1.3],
    [/experiment|evaluation|result|finding|analysis|benchmark|ablation/i, 1.3],
    [/discussion|limitation/i, 1.1],
    [/conclusion|summary|future work/i, 2],
    [/appendix|supplementary|acknowledg/i, 0.15],
];

// "1 Introduction", "2.1. Model Architecture", "IV. RESULTS", "Abstract", "Conclusion"
const HEADING_RE =
    /^(?:(?:\d{1,2}(?:\.\d{1,2})*\.?|[IVX]{1,5}\.)\s+[A-Z][^\n]{2,80}|(?:abstract|introduction|related work|background|methods?|methodology|experiments?|results?|discussion|conclusions?|limitations)\b[^\n]{0,40})$/im;

interface Section {
    heading: string;
    body: string;
    weight: number;
}

export function cleanText(raw: string): string {
    return raw
        .replace(/\u0000/g, "")
        .replace(/(\w)-\n(\w)/g, "$1$2") // re-join hyphenated line breaks
        .replace(/[ \t]+/g, " ")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

function stripReferences(text: string): string {
    const re = /\n\s*(?:\d{1,2}\.?\s*)?(references|bibliography|works cited)\s*\n/gi;
    let cut = -1;
    for (const m of text.matchAll(re)) {
        // only trust a "References" heading in the back half of the paper
        if (m.index !== undefined && m.index > text.length * 0.4) cut = m.index;
    }
    return cut > 0 ? text.slice(0, cut) : text;
}

function splitSections(text: string): Section[] {
    const lines = text.split("\n");
    const sections: Section[] = [{ heading: "Front matter", body: "", weight: 1.5 }];
    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.length < 90 && HEADING_RE.test(trimmed)) {
            const weight = HEADING_WEIGHTS.find(([re]) => re.test(trimmed))?.[1] ?? 1;
            sections.push({ heading: trimmed, body: "", weight });
        } else {
            sections[sections.length - 1].body += line + "\n";
        }
    }
    return sections.filter((s) => s.body.trim().length > 0);
}

export function condense(raw: string, budget = 18000): string {
    const text = stripReferences(cleanText(raw));
    if (text.length <= budget) return text;

    const sections = splitSections(text);
    if (sections.length < 3) {
        // No usable structure: take beginning, middle and end.
        const third = Math.floor(budget / 3);
        const mid = Math.floor(text.length / 2 - third / 2);
        return [text.slice(0, third), text.slice(mid, mid + third), text.slice(-third)].join("\n[...]\n");
    }

    // Weighted share of the budget per section, never more than the section itself.
    let remaining = budget - sections.reduce((n, s) => n + s.heading.length + 2, 0);
    const alloc = new Array(sections.length).fill(0);
    let open = sections.map((_, i) => i);
    while (remaining > 200 && open.length) {
        const totalWeight = open.reduce((n, i) => n + sections[i].weight, 0);
        const nextOpen: number[] = [];
        let spent = 0;
        for (const i of open) {
            const share = Math.floor((remaining * sections[i].weight) / totalWeight);
            const room = sections[i].body.length - alloc[i];
            const take = Math.min(share, room);
            alloc[i] += take;
            spent += take;
            if (alloc[i] < sections[i].body.length) nextOpen.push(i);
        }
        remaining -= spent;
        if (spent === 0) break;
        open = nextOpen;
    }

    return sections
        .map((s, i) => {
            const body = s.body.length > alloc[i] ? s.body.slice(0, alloc[i]).replace(/\s+\S*$/, "") + " [...]" : s.body;
            return `${s.heading}\n${body.trim()}`;
        })
        .join("\n\n");
}
