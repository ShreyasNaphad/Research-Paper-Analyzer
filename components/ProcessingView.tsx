"use client";

import { useEffect, useState } from "react";
import { Check, FileText, Loader2, ScanText, Sparkles, Hourglass } from "lucide-react";
import { cn } from "@/lib/utils";

export type ProcessingStage = "reading" | "ocr" | "ai" | "waiting";

interface Props {
    fileName: string;
    stage: ProcessingStage;
    message: string;
    percent: number;
    usedOcr: boolean;
    retryIn?: number;
}

const AI_TIPS = [
    "Finding the core idea…",
    "Pulling out the key numbers…",
    "Drawing the concept map…",
    "Writing the story version…",
    "Picking the terms you need to know…",
    "Writing quiz questions…",
];

export function ProcessingView({ fileName, stage, message, percent, usedOcr, retryIn }: Props) {
    const [tip, setTip] = useState(0);
    const [aiSeconds, setAiSeconds] = useState(0);
    useEffect(() => {
        if (stage !== "ai") return;
        const t = setInterval(() => {
            setTip((n) => n + 1);
            setAiSeconds((s) => s + 1);
        }, 1000);
        return () => {
            clearInterval(t);
            setAiSeconds(0);
        };
    }, [stage]);

    const order: ProcessingStage[] = ["reading", "ocr", "ai"];
    const pos = order.indexOf(stage === "waiting" ? "ai" : stage);

    const rows = [
        { id: "reading" as const, icon: FileText, label: "Reading the document" },
        ...(usedOcr || stage === "ocr" ? [{ id: "ocr" as const, icon: ScanText, label: "Reading scanned pages (OCR)" }] : []),
        { id: "ai" as const, icon: Sparkles, label: "Building your study kit" },
    ];

    return (
        <div className="mx-auto w-full max-w-lg animate-fade-in rounded-3xl border border-zinc-200 bg-white p-8 shadow-xl shadow-zinc-200/50 dark:border-zinc-800 dark:bg-zinc-900 dark:shadow-none">
            <p className="mb-6 truncate text-center text-sm text-zinc-500">{fileName}</p>
            <ol className="space-y-5">
                {rows.map((r) => {
                    const idx = order.indexOf(r.id);
                    const isDone = idx < pos;
                    const isActive = idx === pos;
                    return (
                        <li key={r.id} className="flex gap-4">
                            <span
                                className={cn(
                                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition",
                                    isDone && "bg-emerald-500 text-white",
                                    isActive && "bg-gradient-to-br from-primary-blue to-accent-purple text-white",
                                    !isDone && !isActive && "bg-zinc-100 text-zinc-400 dark:bg-zinc-800"
                                )}
                            >
                                {isDone ? <Check className="h-5 w-5" /> : isActive ? <Loader2 className="h-5 w-5 animate-spin" /> : <r.icon className="h-5 w-5" />}
                            </span>
                            <div className="min-w-0 flex-1 pt-0.5">
                                <p className={cn("font-semibold", !isActive && !isDone && "text-zinc-400")}>{r.label}</p>
                                {isActive && r.id !== "ai" && (
                                    <>
                                        <p className="text-sm text-zinc-500">{message}</p>
                                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800">
                                            <div className="h-full bg-primary-blue transition-all duration-300" style={{ width: `${percent}%` }} />
                                        </div>
                                    </>
                                )}
                                {isActive && r.id === "ai" && stage === "ai" && (
                                    <>
                                        <p key={Math.floor(tip / 2)} className="animate-fade-in text-sm text-zinc-500">
                                            {AI_TIPS[Math.floor(tip / 2) % AI_TIPS.length]}
                                        </p>
                                        {aiSeconds > 15 && (
                                            <p className="mt-1 flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400">
                                                <Hourglass className="h-4 w-4" /> High demand right now. You&apos;re in line, this can take up to a minute.
                                            </p>
                                        )}
                                    </>
                                )}
                                {isActive && stage === "waiting" && (
                                    <p className="flex items-center gap-1.5 text-sm text-amber-600 dark:text-amber-400">
                                        <Hourglass className="h-4 w-4" />
                                        Lots of people are using the app. Retrying automatically in {retryIn}s…
                                    </p>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}
