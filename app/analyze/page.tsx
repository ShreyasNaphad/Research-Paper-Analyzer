"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, Lock, Compass, BookOpenText, Network, Layers, Trophy } from "lucide-react";
import { FileUpload } from "@/components/FileUpload";
import { ProcessingView, type ProcessingStage } from "@/components/ProcessingView";
import { StudyView } from "@/components/study/StudyView";
import { extractDocument, PasswordRequiredError, type ExtractResult } from "@/lib/extract";
import type { AnalyzeResponse } from "@/types";

const STORAGE_KEY = "researched:last";
const MAX_AUTO_RETRIES = 8;

type Phase =
    | { kind: "idle" }
    | { kind: "working"; stage: ProcessingStage; message: string; percent: number; usedOcr: boolean; retryIn?: number }
    | { kind: "password"; incorrect: boolean }
    | { kind: "error"; message: string }
    | { kind: "done"; data: AnalyzeResponse };

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default function AnalyzePage() {
    const [phase, setPhase] = useState<Phase>({ kind: "idle" });
    const [file, setFile] = useState<File | null>(null);
    const [password, setPassword] = useState("");
    const runId = useRef(0);

    // Restore the last analysis so a refresh doesn't lose it.
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const { data, fileName } = JSON.parse(saved);
                if (data?.analysis) {
                    setFile(new File([], fileName || "paper.pdf"));
                    setPhase({ kind: "done", data });
                }
            }
        } catch {}
    }, []);

    const analyzeText = async (extracted: ExtractResult, usedOcr: boolean, id: number, fileName: string) => {
        for (let attempt = 0; attempt <= MAX_AUTO_RETRIES; attempt++) {
            setPhase({ kind: "working", stage: "ai", message: "", percent: 0, usedOcr });
            const res = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ text: extracted.text, hash: extracted.hash, pages: extracted.pages, ocrPages: extracted.ocrPages }),
            });
            if (id !== runId.current) return;
            const body = await res.json().catch(() => null);

            if (res.ok && body?.analysis) {
                setPhase({ kind: "done", data: body });
                try {
                    localStorage.setItem(STORAGE_KEY, JSON.stringify({ data: body, fileName }));
                } catch {}
                return;
            }
            // 429 = all models busy; 502/504 = the host cut off a slow request. Both are worth retrying.
            const retryable = res.status === 429 || res.status === 502 || res.status === 504;
            if (retryable && attempt < MAX_AUTO_RETRIES) {
                let wait = Math.min(Number(body?.retryAfter) || (res.status === 429 ? 15 : 5), 60);
                while (wait > 0) {
                    if (id !== runId.current) return;
                    setPhase({ kind: "working", stage: "waiting", message: "", percent: 0, usedOcr, retryIn: wait });
                    await sleep(1000);
                    wait--;
                }
                continue;
            }
            throw new Error(body?.error || `The server returned an error (${res.status}). Please try again.`);
        }
    };

    const start = async (f: File, pwd?: string) => {
        const id = ++runId.current;
        setFile(f);
        let usedOcr = false;
        setPhase({ kind: "working", stage: "reading", message: "Opening file…", percent: 0, usedOcr });
        try {
            const extracted = await extractDocument(
                f,
                (p) => {
                    if (id !== runId.current) return;
                    if (p.stage === "ocr") usedOcr = true;
                    setPhase({ kind: "working", stage: p.stage, message: p.message, percent: p.percent, usedOcr });
                },
                pwd
            );
            if (extracted.text.replace(/\s/g, "").length < 200) {
                throw new Error(
                    "We couldn't find readable text in this file, even after trying text recognition. Is it a photo-only or blank document?"
                );
            }
            await analyzeText(extracted, usedOcr, id, f.name);
        } catch (err) {
            if (id !== runId.current) return;
            if (err instanceof PasswordRequiredError) {
                setPhase({ kind: "password", incorrect: err.incorrect });
                return;
            }
            const message = err instanceof TypeError ? "Couldn't reach the server. Check your connection and try again." : (err as Error).message;
            setPhase({ kind: "error", message });
        }
    };

    const reset = () => {
        runId.current++;
        setPhase({ kind: "idle" });
        setFile(null);
        setPassword("");
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch {}
    };

    if (phase.kind === "done" && file) {
        return (
            <div className="mx-auto max-w-7xl px-4 pb-24 pt-24 md:pt-28">
                <StudyView data={phase.data} fileName={file.name} onReset={reset} />
            </div>
        );
    }

    return (
        <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-3xl flex-col items-center justify-center px-4 pb-20 pt-28">
            <div className="mb-10 text-center">
                <h1 className="text-4xl font-bold tracking-tight md:text-5xl">Understand any paper in 15 minutes</h1>
                <p className="mx-auto mt-4 max-w-xl text-lg text-zinc-500">
                    Upload a research paper and get a guided learning path: overview, story, visual map, flashcards and a quiz.
                </p>
            </div>

            {phase.kind === "working" && file ? (
                <ProcessingView
                    fileName={file.name}
                    stage={phase.stage}
                    message={phase.message}
                    percent={phase.percent}
                    usedOcr={phase.usedOcr}
                    retryIn={phase.retryIn}
                />
            ) : phase.kind === "password" && file ? (
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        start(file, password);
                    }}
                    className="w-full max-w-md animate-fade-in rounded-3xl border border-zinc-200 bg-white p-8 dark:border-zinc-800 dark:bg-zinc-900"
                >
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-900/30">
                        <Lock className="h-6 w-6" />
                    </div>
                    <h2 className="text-xl font-bold">This PDF is password protected</h2>
                    <p className="mt-1 text-sm text-zinc-500">
                        Enter the password to open <b>{file.name}</b>. It stays in your browser and is never uploaded.
                    </p>
                    <input
                        type="password"
                        autoFocus
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="mt-5 w-full rounded-xl border border-zinc-300 bg-transparent px-4 py-3 outline-none focus:border-primary-blue focus:ring-2 focus:ring-primary-blue/20 dark:border-zinc-700"
                        placeholder="PDF password"
                    />
                    {phase.incorrect && <p className="mt-2 text-sm text-rose-600">That password didn&apos;t work. Try again.</p>}
                    <div className="mt-5 flex gap-3">
                        <button type="button" onClick={reset} className="flex-1 rounded-xl border border-zinc-200 py-3 font-semibold dark:border-zinc-700">
                            Cancel
                        </button>
                        <button type="submit" disabled={!password} className="flex-1 rounded-xl bg-primary-blue py-3 font-semibold text-white disabled:opacity-50">
                            Unlock
                        </button>
                    </div>
                </form>
            ) : (
                <div className="w-full space-y-4">
                    {phase.kind === "error" && (
                        <div className="flex animate-slide-up items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                            <div className="flex-1">
                                <p className="font-semibold text-rose-800 dark:text-rose-300">We couldn&apos;t analyze that file</p>
                                <p className="text-sm text-rose-700/80 dark:text-rose-300/80">{phase.message}</p>
                            </div>
                            {file && (
                                <button onClick={() => start(file)} className="shrink-0 rounded-full bg-rose-600 px-4 py-1.5 text-sm font-semibold text-white">
                                    Retry
                                </button>
                            )}
                        </div>
                    )}
                    <FileUpload onFileSelect={(f) => start(f)} />

                    <div className="grid grid-cols-5 gap-2 pt-6 text-center text-xs text-zinc-500">
                        {[
                            { icon: Compass, label: "Overview" },
                            { icon: BookOpenText, label: "Story" },
                            { icon: Network, label: "Visual map" },
                            { icon: Layers, label: "Flashcards" },
                            { icon: Trophy, label: "Quiz" },
                        ].map((x) => (
                            <div key={x.label} className="flex flex-col items-center gap-2">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
                                    <x.icon className="h-5 w-5 text-primary-blue" />
                                </span>
                                {x.label}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
