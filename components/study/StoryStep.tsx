"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Globe, Mountain, Lightbulb, FlaskConical, Rocket } from "lucide-react";
import type { StoryChapter } from "@/types";
import { cn } from "@/lib/utils";

const CHAPTER_STYLE = [
    { icon: Globe, tint: "from-sky-500 to-blue-600" },
    { icon: Mountain, tint: "from-rose-500 to-orange-500" },
    { icon: Lightbulb, tint: "from-amber-400 to-yellow-500" },
    { icon: FlaskConical, tint: "from-emerald-500 to-teal-600" },
    { icon: Rocket, tint: "from-violet-500 to-fuchsia-600" },
];

export function StoryStep({ story, onFinish }: { story: StoryChapter[]; onFinish: () => void }) {
    const [index, setIndex] = useState(0);
    const chapter = story[index];
    const style = CHAPTER_STYLE[index % CHAPTER_STYLE.length];
    const Icon = style.icon;
    const last = index === story.length - 1;

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "ArrowRight") setIndex((i) => Math.min(i + 1, story.length - 1));
            if (e.key === "ArrowLeft") setIndex((i) => Math.max(i - 1, 0));
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [story.length]);

    if (!story.length) return <p className="text-zinc-500">No story was generated for this paper.</p>;

    return (
        <div className="space-y-6">
            {/* chapter dots */}
            <div className="flex items-center gap-2">
                {story.map((c, i) => (
                    <button
                        key={i}
                        onClick={() => setIndex(i)}
                        aria-label={`Chapter ${i + 1}: ${c.heading}`}
                        className={cn(
                            "h-2 flex-1 rounded-full transition-all",
                            i <= index ? "bg-gradient-to-r from-primary-blue to-accent-purple" : "bg-zinc-200 dark:bg-zinc-800"
                        )}
                    />
                ))}
            </div>

            <article
                key={index}
                className="animate-slide-up overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900"
            >
                <div className={cn("flex items-center gap-4 bg-gradient-to-r p-6 text-white", style.tint)}>
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
                        <Icon className="h-7 w-7" />
                    </div>
                    <div>
                        <div className="text-xs font-bold uppercase tracking-widest text-white/80">
                            Chapter {index + 1} of {story.length}
                        </div>
                        <h3 className="text-2xl font-bold">{chapter.heading}</h3>
                    </div>
                </div>
                <p className="p-6 font-serif text-xl leading-relaxed text-zinc-800 md:p-10 md:text-2xl dark:text-zinc-200">
                    {chapter.text}
                </p>
            </article>

            <div className="flex items-center justify-between">
                <button
                    onClick={() => setIndex((i) => i - 1)}
                    disabled={index === 0}
                    className="flex items-center gap-2 rounded-full px-4 py-2 font-medium text-zinc-600 transition hover:bg-zinc-100 disabled:opacity-30 dark:text-zinc-400 dark:hover:bg-zinc-800"
                >
                    <ArrowLeft className="h-4 w-4" /> Previous
                </button>
                <span className="hidden text-xs text-zinc-400 sm:block">Tip: use ← → keys</span>
                <button
                    onClick={() => (last ? onFinish() : setIndex((i) => i + 1))}
                    className="flex items-center gap-2 rounded-full bg-zinc-900 px-5 py-2.5 font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-900"
                >
                    {last ? "Finish story" : "Next chapter"} <ArrowRight className="h-4 w-4" />
                </button>
            </div>
        </div>
    );
}
