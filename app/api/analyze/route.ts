import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { condense, cleanText } from "@/lib/condense";
import { normalizeAnalysis, isUsable } from "@/lib/normalize";
import type { AnalyzeResponse, PaperAnalysis } from "@/types";

export const maxDuration = 60;

// Groq's free tier gives each model its own 8k tokens/min budget, so we try the best model
// first and fall back to the next one when it is rate limited. Override with GROQ_MODELS.
const MODELS = (process.env.GROQ_MODELS || "openai/gpt-oss-120b,qwen/qwen3.8-27b,openai/gpt-oss-20b")
    .split(",")
    .map((m) => m.trim())
    .filter(Boolean);

const TEXT_BUDGET = Number(process.env.PAPER_CHAR_BUDGET || 18000);

// Hosts like Netlify end API calls after ~10s, so keep each request short and let the
// browser retry instead of holding requests open. Raise these on hosts with longer limits.
const GROQ_TIMEOUT_MS = Number(process.env.GROQ_TIMEOUT_MS || 25_000);
const MAX_QUEUE_WAIT_MS = Number(process.env.QUEUE_WAIT_MS || 3_000);

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY, maxRetries: 0, timeout: GROQ_TIMEOUT_MS });

// --- small in-memory state (per server instance) ---
const cache = new Map<string, { analysis: PaperAnalysis; model: string }>();
const inFlight = new Map<string, Promise<{ analysis: PaperAnalysis; model: string }>>();
const coolingUntil = new Map<string, number>();
const CACHE_LIMIT = 200;

const SYSTEM_PROMPT = `You are a brilliant teacher who helps people fully understand a research paper in 15 minutes.
Read the paper text and return ONE JSON object with exactly these keys:
{
  "title": string,                       // the paper's real title
  "authors": string,                     // e.g. "He, Zhang, Ren, Sun" (or "" if unknown)
  "fieldOfStudy": string,                // 1-4 words
  "tldr": string,                        // one sentence, max 30 words
  "problem": string,                     // the question or gap the paper tackles, 1-2 sentences
  "summary": string,                     // 100-140 words, plain English, what they did and found
  "eli5": string,                        // 60-90 words, explain to a curious 12-year-old with an everyday analogy
  "keyInsights": string[],               // exactly 5 short, specific takeaways
  "keyNumbers": [{"value": string, "label": string}],   // 3-4 headline numbers from the paper, e.g. {"value":"3.57%","label":"top-5 error on ImageNet"}
  "methodology": string,                 // 60-100 words, markdown allowed
  "results": string,                     // 60-100 words, markdown allowed, include real numbers
  "conclusions": string,                 // 40-70 words
  "limitations": string[],               // 2-4 items
  "methodSteps": [{"title": string, "detail": string}],  // 4-6 steps showing HOW the method works, in order; title max 5 words, detail max 25 words
  "conceptMap": {"center": string, "branches": [{"label": string, "children": string[]}]},  // center = core idea (max 4 words); 4-5 branches (max 3 words) each with 2-3 children (max 5 words)
  "story": [{"heading": string, "text": string}],        // exactly 5 chapters telling the paper as a story: 1 the world before & the problem, 2 the obstacle, 3 the big idea, 4 the experiment & twist, 5 what changed. Each "text" is 3-4 full sentences (60-90 words), vivid but accurate
  "glossary": [{"term": string, "definition": string}],  // 6-8 key terms a newcomer must know, definitions max 25 words
  "quiz": [{"question": string, "options": string[4], "correctIndex": number, "explanation": string, "difficulty": "easy"|"medium"|"hard"}]  // exactly 8 questions: 3 easy, 3 medium, 2 hard; correctIndex is 0-3; vary the position of the correct answer; explanation max 30 words
}
Rules: base everything strictly on the paper; never invent numbers; no text outside the JSON.`;

class AllBusyError extends Error {
    constructor(public retryAfter: number) {
        super("All AI models are busy right now.");
    }
}

// One paper uses most of a model's per-minute token budget, so each model works on one
// paper at a time and other requests wait in line for the next free model.
const busy = new Set<string>();
const TOKENS_PER_PAPER = 7000;

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const isFree = (m: string) => !busy.has(m) && (coolingUntil.get(m) ?? 0) <= Date.now();

async function acquireModel(exclude: Set<string>): Promise<string> {
    const deadline = Date.now() + MAX_QUEUE_WAIT_MS;
    for (;;) {
        const model = MODELS.find((m) => !exclude.has(m) && isFree(m));
        if (model) {
            busy.add(model);
            return model;
        }
        if (MODELS.every((m) => exclude.has(m)) || Date.now() > deadline) {
            const soonest = Math.min(...MODELS.map((m) => (coolingUntil.get(m) ?? 0) - Date.now()));
            throw new AllBusyError(Math.max(5, Math.ceil(soonest / 1000) + Math.floor(Math.random() * 5)));
        }
        await sleep(400 + Math.random() * 400);
    }
}

/** Parses Groq durations like "577ms", "7.66s" or "1m26.4s" into milliseconds. */
function parseDuration(raw: string | null | undefined): number {
    if (!raw) return 0;
    let ms = 0;
    for (const [, n, unit] of raw.matchAll(/([\d.]+)(ms|m|s|h)/g)) {
        ms += Number(n) * (unit === "ms" ? 1 : unit === "s" ? 1000 : unit === "m" ? 60_000 : 3_600_000);
    }
    return ms;
}

function headerOf(err: unknown, name: string): string | undefined {
    const h = (err as { headers?: Headers | Record<string, string> })?.headers;
    if (!h) return undefined;
    return typeof (h as Headers).get === "function" ? (h as Headers).get(name) ?? undefined : (h as Record<string, string>)[name];
}

async function runAnalysis(paperText: string): Promise<{ analysis: PaperAnalysis; model: string }> {
    let lastError: unknown = null;
    // Models that returned unusable output are skipped; rate-limited ones just cool down.
    const failed = new Set<string>();

    while (failed.size < MODELS.length) {
        const model = await acquireModel(failed);
        try {
            console.log(`[analyze] trying ${model}`);
            const { data: response, response: raw } = await groq.chat.completions
                .create({
                    model,
                    messages: [
                        { role: "system", content: SYSTEM_PROMPT },
                        { role: "user", content: `PAPER TEXT:

${paperText}` },
                    ],
                    response_format: { type: "json_object" },
                    temperature: 0.4,
                    max_completion_tokens: 6000,
                    ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" as const } : {}),
                })
                .withResponse();

            // If the model's minute budget can't fit another paper, rest it until it refills.
            const remaining = Number(raw.headers.get("x-ratelimit-remaining-tokens"));
            if (Number.isFinite(remaining) && remaining < TOKENS_PER_PAPER) {
                coolingUntil.set(model, Date.now() + parseDuration(raw.headers.get("x-ratelimit-reset-tokens")) + 500);
            }

            const content = response.choices[0]?.message?.content;
            if (!content) throw new Error("Empty response");
            const analysis = normalizeAnalysis(JSON.parse(content));
            if (!isUsable(analysis)) throw new Error("Incomplete analysis");
            console.log(`[analyze] ${model} ok, ${response.usage?.total_tokens} tokens`);
            return { analysis, model };
        } catch (err) {
            lastError = err;
            const status = (err as { status?: number })?.status;
            if (status === 429 || status === 503) {
                const wait =
                    parseDuration(headerOf(err, "x-ratelimit-reset-tokens")) ||
                    Number(headerOf(err, "retry-after") || 20) * 1000;
                coolingUntil.set(model, Date.now() + wait + 500);
                console.warn(`[analyze] ${model} rate limited, cooling ${Math.round(wait / 1000)}s`);
            } else {
                failed.add(model);
                console.warn(`[analyze] ${model} failed:`, (err as Error)?.message);
            }
        } finally {
            busy.delete(model);
        }
    }
    throw lastError instanceof Error ? lastError : new Error("Analysis failed");
}

export async function POST(req: NextRequest) {
    try {
        if (!process.env.GROQ_API_KEY) {
            return NextResponse.json({ error: "Server is missing GROQ_API_KEY." }, { status: 500 });
        }

        const body = await req.json().catch(() => null);
        const rawText: string = typeof body?.text === "string" ? body.text : "";
        const hash: string = typeof body?.hash === "string" ? body.hash.slice(0, 128) : "";
        const text = cleanText(rawText);

        if (text.length < 200) {
            return NextResponse.json(
                { error: "We couldn't find enough readable text in this document to analyze." },
                { status: 400 }
            );
        }

        const paperText = condense(text, TEXT_BUDGET);
        const key = hash || `${text.length}:${text.slice(0, 200)}`;
        const meta = {
            charsExtracted: text.length,
            charsSent: paperText.length,
            pages: Number(body?.pages) || undefined,
            ocrPages: Number(body?.ocrPages) || undefined,
        };

        const hit = cache.get(key);
        if (hit) {
            return NextResponse.json<AnalyzeResponse>({ analysis: hit.analysis, meta: { ...meta, model: hit.model, cached: true } });
        }

        // If several people upload the same paper at once, only call the model once.
        let job = inFlight.get(key);
        if (!job) {
            job = runAnalysis(paperText).finally(() => inFlight.delete(key));
            inFlight.set(key, job);
        }
        const result = await job;

        cache.set(key, result);
        if (cache.size > CACHE_LIMIT) cache.delete(cache.keys().next().value!);

        return NextResponse.json<AnalyzeResponse>({ analysis: result.analysis, meta: { ...meta, model: result.model, cached: false } });
    } catch (error) {
        if (error instanceof AllBusyError) {
            return NextResponse.json(
                { error: "Lots of people are analyzing papers right now.", retryAfter: error.retryAfter },
                { status: 429, headers: { "Retry-After": String(error.retryAfter) } }
            );
        }
        console.error("[analyze] error:", error);
        return NextResponse.json(
            { error: (error as Error)?.message || "Something went wrong while analyzing the paper." },
            { status: 500 }
        );
    }
}
