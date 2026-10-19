"use client";

import { useState } from "react";
import { Lightbulb, Target, Sparkles, Baby, GraduationCap } from "lucide-react";
import type { PaperAnalysis } from "@/types";
import { cn } from "@/lib/utils";

export function OverviewStep({ analysis }: { analysis: PaperAnalysis }) {
    const [simple, setSimple] = useState(false);

    return (
        <div className="space-y-8">
            {/* TL;DR */}
            <div className="rounded-2xl bg-gradient-to-br from-primary-blue to-accent-purple p-[1px]">
                <div className="rounded-[15px] bg-white/95 p-6 dark:bg-zinc-950/95">
                    <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary-blue">
                        <Sparkles className="h-4 w-4" /> In one sentence
                    </div>
                    <p className="text-xl font-semibold leading-snug text-zinc-900 md:text-2xl dark:text-white">{analysis.tldr}</p>
                </div>
            </div>

            {/* Key numbers */}
            {analysis.keyNumbers.length > 0 && (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                    {analysis.keyNumbers.map((k, i) => (
                        <div
                            key={i}
                            className="animate-slide-up rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                            style={{ animationDelay: `${i * 80}ms`, animationFillMode: "backwards" }}
                        >
                            <div className="bg-gradient-to-r from-primary-blue to-accent-purple bg-clip-text text-2xl font-black text-transparent md:text-3xl">
                                {k.value}
                            </div>
                            <div className="mt-1 text-xs leading-snug text-zinc-500 dark:text-zinc-400">{k.label}</div>
                        </div>
                    ))}
                </div>
            )}

            {/* Problem */}
            {analysis.problem && (
                <div className="flex gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 dark:border-amber-900/50 dark:bg-amber-950/20">
                    <Target className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <div>
                        <div className="mb-1 text-sm font-bold text-amber-800 dark:text-amber-300">The problem they tackle</div>
                        <p className="leading-relaxed text-amber-900/80 dark:text-amber-100/80">{analysis.problem}</p>
                    </div>
                </div>
            )}

            {/* Summary with simple toggle */}
            <section className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <h3 className="text-lg font-bold">Summary</h3>
                    {analysis.eli5 && (
                        <div className="inline-flex rounded-full bg-zinc-100 p-1 text-sm dark:bg-zinc-800">
                            <button
                                onClick={() => setSimple(false)}
                                className={cn(
                                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition",
                                    !simple ? "bg-white shadow-sm dark:bg-zinc-700" : "text-zinc-500"
                                )}
                            >
                                <GraduationCap className="h-4 w-4" /> Standard
                            </button>
                            <button
                                onClick={() => setSimple(true)}
                                className={cn(
                                    "flex items-center gap-1.5 rounded-full px-3 py-1.5 font-medium transition",
                                    simple ? "bg-white shadow-sm dark:bg-zinc-700" : "text-zinc-500"
                                )}
                            >
                                <Baby className="h-4 w-4" /> Explain like I&apos;m 12
                            </button>
                        </div>
                    )}
                </div>
                <p key={String(simple)} className="animate-fade-in text-[17px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {simple ? analysis.eli5 : analysis.summary}
                </p>
            </section>

            {/* Insights */}
            <section>
                <h3 className="mb-4 flex items-center gap-2 text-lg font-bold">
                    <Lightbulb className="h-5 w-5 text-amber-500" /> Key insights
                </h3>
                <ol className="space-y-3">
                    {analysis.keyInsights.map((insight, i) => (
                        <li
                            key={i}
                            className="flex animate-slide-up gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900"
                            style={{ animationDelay: `${i * 60}ms`, animationFillMode: "backwards" }}
                        >
                            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-blue/10 text-sm font-bold text-primary-blue">
                                {i + 1}
                            </span>
                            <span className="leading-relaxed text-zinc-700 dark:text-zinc-300">{insight}</span>
                        </li>
                    ))}
                </ol>
            </section>
        </div>
    );
}
