"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Check, Clock, Download, FileText, Plus, ScanText } from "lucide-react";
import type { AnalyzeResponse } from "@/types";
import { cn } from "@/lib/utils";
import { toStudyNotes, downloadText } from "@/lib/notes";
import { STEPS, type StepId } from "./steps";
import { OverviewStep } from "./OverviewStep";
import { StoryStep } from "./StoryStep";
import { VisualStep } from "./VisualStep";
import { DeepDiveStep } from "./DeepDiveStep";
import { FlashcardsStep } from "./FlashcardsStep";
import { QuizStep } from "./QuizStep";

interface Props {
    data: AnalyzeResponse;
    fileName: string;
    onReset: () => void;
}

export function StudyView({ data, fileName, onReset }: Props) {
    const { analysis, meta } = data;
    const [active, setActive] = useState<StepId>("overview");
    const [done, setDone] = useState<Set<StepId>>(new Set());

    const index = STEPS.findIndex((s) => s.id === active);
    const step = STEPS[index];
    const minutesLeft = STEPS.filter((s) => !done.has(s.id)).reduce((n, s) => n + s.minutes, 0);

    useEffect(() => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    }, [active]);

    const complete = (id: StepId) => setDone((d) => new Set(d).add(id));
    const goNext = () => {
        complete(active);
        if (index < STEPS.length - 1) setActive(STEPS[index + 1].id);
    };

    return (
        <div className="animate-fade-in">
            {/* Paper header */}
            <header className="mb-8 rounded-3xl border border-zinc-200 bg-white p-6 md:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="flex flex-col gap-6 md:flex-row md:items-start md:justify-between">
                    <div className="min-w-0 space-y-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                            <span className="rounded-full bg-primary-blue/10 px-3 py-1 text-primary-blue">{analysis.fieldOfStudy}</span>
                            {meta.pages ? (
                                <span className="flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                                    <FileText className="h-3 w-3" /> {meta.pages} pages
                                </span>
                            ) : null}
                            {meta.ocrPages ? (
                                <span className="flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                                    <ScanText className="h-3 w-3" /> {meta.ocrPages} scanned pages read with OCR
                                </span>
                            ) : null}
                        </div>
                        <h1 className="text-2xl font-bold leading-tight tracking-tight md:text-3xl">{analysis.title}</h1>
                        {analysis.authors && <p className="text-zinc-500">{analysis.authors}</p>}
                    </div>
                    <div className="flex shrink-0 gap-2">
                        <button
                            onClick={() => downloadText(fileName.replace(/\.[^.]+$/, "") + "-study-notes.md", toStudyNotes(analysis))}
                            className="flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-sm font-semibold transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                        >
                            <Download className="h-4 w-4" /> Notes
                        </button>
                        <button
                            onClick={onReset}
                            className="flex items-center gap-2 rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-900"
                        >
                            <Plus className="h-4 w-4" /> New paper
                        </button>
                    </div>
                </div>

                {/* overall progress */}
                <div className="mt-6 flex items-center gap-4">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-primary-blue to-accent-purple transition-all duration-700"
                            style={{ width: `${(done.size / STEPS.length) * 100}%` }}
                        />
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-sm font-medium text-zinc-500">
                        <Clock className="h-4 w-4" />
                        {done.size === STEPS.length ? "Paper mastered" : `~${minutesLeft} min left`}
                    </span>
                </div>
            </header>

            <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[250px_minmax(0,1fr)]">
                {/* Step navigation */}
                <nav className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:sticky lg:top-24 lg:mx-0 lg:flex-col lg:self-start lg:overflow-visible lg:px-0">
                    {STEPS.map((s, i) => {
                        const isActive = s.id === active;
                        const isDone = done.has(s.id);
                        return (
                            <button
                                key={s.id}
                                onClick={() => setActive(s.id)}
                                className={cn(
                                    "flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition lg:w-full",
                                    isActive ? "bg-white shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800" : "hover:bg-white/60 dark:hover:bg-zinc-900/60"
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
                                        isDone ? "bg-emerald-500 text-white" : isActive ? "bg-gradient-to-br from-primary-blue to-accent-purple text-white" : "bg-zinc-100 text-zinc-500 dark:bg-zinc-800"
                                    )}
                                >
                                    {isDone ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                                </span>
                                <span className="min-w-0">
                                    <span className={cn("block text-sm font-semibold", !isActive && "text-zinc-600 dark:text-zinc-300")}>
                                        <span className="text-zinc-400">{i + 1}.</span> {s.label}
                                    </span>
                                    <span className="hidden text-xs text-zinc-400 lg:block">
                                        {s.blurb} · {s.minutes} min
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </nav>

                {/* Active step */}
                <main className="min-w-0">
                    <div className="mb-6">
                        <div className="text-xs font-bold uppercase tracking-widest text-primary-blue">
                            Step {index + 1} of {STEPS.length} · {step.minutes} min
                        </div>
                        <h2 className="mt-1 text-3xl font-bold tracking-tight">{step.label}</h2>
                        <p className="text-zinc-500">{step.blurb}</p>
                    </div>

                    <div key={active} className="animate-fade-in">
                        {active === "overview" && <OverviewStep analysis={analysis} />}
                        {active === "story" && <StoryStep story={analysis.story} onFinish={goNext} />}
                        {active === "visual" && <VisualStep analysis={analysis} />}
                        {active === "deep" && <DeepDiveStep analysis={analysis} />}
                        {active === "cards" && <FlashcardsStep cards={analysis.glossary} onFinish={goNext} />}
                        {active === "quiz" && <QuizStep questions={analysis.quiz} onComplete={() => complete("quiz")} />}
                    </div>

                    {/* steps with their own finish buttons don't need the generic one */}
                    {active !== "story" && active !== "cards" && active !== "quiz" && (
                        <div className="mt-10 flex justify-end">
                            <button
                                onClick={goNext}
                                className="group flex items-center gap-3 rounded-2xl bg-gradient-to-r from-primary-blue to-accent-purple px-6 py-4 text-left text-white shadow-lg shadow-primary-blue/20 transition hover:shadow-xl"
                            >
                                <span>
                                    <span className="block text-xs font-medium text-white/70">Got it — next up</span>
                                    <span className="block font-bold">{STEPS[index + 1].label}</span>
                                </span>
                                <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
                            </button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
