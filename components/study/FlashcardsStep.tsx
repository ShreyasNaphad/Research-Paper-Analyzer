"use client";

import { useState } from "react";
import { Check, RotateCcw, Repeat, PartyPopper } from "lucide-react";
import type { GlossaryTerm } from "@/types";
import { cn } from "@/lib/utils";

export function FlashcardsStep({ cards, onFinish }: { cards: GlossaryTerm[]; onFinish: () => void }) {
    const [queue, setQueue] = useState(() => cards.map((_, i) => i));
    const [flipped, setFlipped] = useState(false);
    const [known, setKnown] = useState(0);

    if (!cards.length) return <p className="text-zinc-500">No key terms were generated for this paper.</p>;

    const restart = () => {
        setQueue(cards.map((_, i) => i));
        setKnown(0);
        setFlipped(false);
    };

    if (!queue.length) {
        return (
            <div className="animate-fade-in rounded-3xl border border-zinc-200 bg-white p-10 text-center dark:border-zinc-800 dark:bg-zinc-900">
                <PartyPopper className="mx-auto mb-4 h-12 w-12 text-amber-500" />
                <h3 className="text-2xl font-bold">All {cards.length} terms learned!</h3>
                <p className="mt-2 text-zinc-500">You now speak this paper&apos;s language.</p>
                <div className="mt-6 flex justify-center gap-3">
                    <button onClick={restart} className="flex items-center gap-2 rounded-full px-4 py-2 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                        <RotateCcw className="h-4 w-4" /> Practice again
                    </button>
                    <button onClick={onFinish} className="rounded-full bg-zinc-900 px-5 py-2.5 font-semibold text-white dark:bg-white dark:text-zinc-900">
                        Continue to quiz
                    </button>
                </div>
            </div>
        );
    }

    const card = cards[queue[0]];
    const answer = (gotIt: boolean) => {
        setFlipped(false);
        // let the card flip back before swapping its content
        setTimeout(() => {
            setQueue((q) => (gotIt ? q.slice(1) : [...q.slice(1), q[0]]));
            if (gotIt) setKnown((k) => k + 1);
        }, 150);
    };

    return (
        <div className="mx-auto max-w-xl space-y-6">
            <div className="flex items-center justify-between text-sm text-zinc-500">
                <span>
                    <b className="text-zinc-900 dark:text-white">{known}</b> of {cards.length} learned
                </span>
                <span>{queue.length} left</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                <div className="h-full bg-emerald-500 transition-all duration-500" style={{ width: `${(known / cards.length) * 100}%` }} />
            </div>

            <button
                onClick={() => setFlipped((f) => !f)}
                className="block h-72 w-full perspective-distant"
                aria-label={flipped ? "Show term" : "Show definition"}
            >
                <div className={cn("relative h-full w-full transition-transform duration-500 transform-3d", flipped && "rotate-y-180")}>
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl border border-zinc-200 bg-white p-8 shadow-sm backface-hidden dark:border-zinc-800 dark:bg-zinc-900">
                        <span className="mb-4 text-xs font-bold uppercase tracking-widest text-zinc-400">Term</span>
                        <span className="text-center text-3xl font-bold">{card.term}</span>
                        <span className="mt-6 text-sm text-zinc-400">Tap to reveal</span>
                    </div>
                    <div className="absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-gradient-to-br from-primary-blue to-accent-purple p-8 text-white shadow-lg rotate-y-180 backface-hidden">
                        <span className="mb-4 text-xs font-bold uppercase tracking-widest text-white/70">{card.term}</span>
                        <span className="text-center text-xl leading-relaxed font-medium">{card.definition}</span>
                    </div>
                </div>
            </button>

            <div className="grid grid-cols-2 gap-3">
                <button
                    onClick={() => answer(false)}
                    className="flex items-center justify-center gap-2 rounded-2xl border border-zinc-200 py-3 font-semibold transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                >
                    <Repeat className="h-4 w-4" /> Review again
                </button>
                <button
                    onClick={() => answer(true)}
                    className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 py-3 font-semibold text-white transition hover:bg-emerald-600"
                >
                    <Check className="h-4 w-4" /> I know this
                </button>
            </div>
        </div>
    );
}
