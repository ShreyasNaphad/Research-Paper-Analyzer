"use client";

import { Microscope, BarChart3, Flag, AlertTriangle } from "lucide-react";
import type { PaperAnalysis } from "@/types";
import { Markdown } from "./Markdown";

export function DeepDiveStep({ analysis }: { analysis: PaperAnalysis }) {
    const blocks = [
        { title: "Methodology", icon: Microscope, color: "text-primary-blue bg-primary-blue/10", body: analysis.methodology },
        { title: "Results", icon: BarChart3, color: "text-emerald-600 bg-emerald-500/10", body: analysis.results },
        { title: "Conclusions", icon: Flag, color: "text-accent-purple bg-accent-purple/10", body: analysis.conclusions },
    ].filter((b) => b.body);

    return (
        <div className="space-y-4">
            {blocks.map((b) => (
                <section key={b.title} className="rounded-2xl border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <h3 className="mb-3 flex items-center gap-3 text-lg font-bold">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${b.color}`}>
                            <b.icon className="h-5 w-5" />
                        </span>
                        {b.title}
                    </h3>
                    <Markdown>{b.body}</Markdown>
                </section>
            ))}

            {analysis.limitations.length > 0 && (
                <section className="rounded-2xl border border-orange-200 bg-orange-50 p-6 dark:border-orange-900/50 dark:bg-orange-950/20">
                    <h3 className="mb-3 flex items-center gap-2 text-lg font-bold text-orange-800 dark:text-orange-300">
                        <AlertTriangle className="h-5 w-5" /> Limitations to keep in mind
                    </h3>
                    <ul className="space-y-2">
                        {analysis.limitations.map((l, i) => (
                            <li key={i} className="flex gap-2 text-orange-900/80 dark:text-orange-100/80">
                                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                                {l}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </div>
    );
}
