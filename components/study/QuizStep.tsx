"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Award } from "lucide-react";
import type { QuizQuestion } from "@/types";
import { cn } from "@/lib/utils";

const DIFFICULTY = {
    easy: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    hard: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
};

export function QuizStep({ questions, onComplete }: { questions: QuizQuestion[]; onComplete: (score: number) => void }) {
    const [current, setCurrent] = useState(0);
    const [answers, setAnswers] = useState<(number | null)[]>(() => questions.map(() => null));
    const [done, setDone] = useState(false);

    if (!questions.length) return <p className="text-zinc-500">No quiz was generated for this paper.</p>;

    const q = questions[current];
    const picked = answers[current];
    const answered = picked !== null;
    const score = answers.filter((a, i) => a === questions[i].correctIndex).length;

    const pick = (i: number) => {
        if (answered) return;
        setAnswers((a) => a.map((v, j) => (j === current ? i : v)));
    };

    const next = () => {
        if (current < questions.length - 1) setCurrent((c) => c + 1);
        else {
            setDone(true);
            onComplete(score);
        }
    };

    const restart = () => {
        setAnswers(questions.map(() => null));
        setCurrent(0);
        setDone(false);
    };

    if (done) {
        const pct = Math.round((score / questions.length) * 100);
        const verdict = pct >= 80 ? "You've mastered this paper!" : pct >= 50 ? "Solid understanding." : "Worth another look.";
        const missed = questions.map((qq, i) => ({ qq, i })).filter(({ qq, i }) => answers[i] !== qq.correctIndex);
        return (
            <div className="animate-fade-in space-y-6">
                <div className="rounded-3xl border border-zinc-200 bg-white p-8 text-center dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="relative mx-auto mb-4 h-32 w-32">
                        <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                            <circle cx="18" cy="18" r="15.9" fill="none" className="stroke-zinc-200 dark:stroke-zinc-800" strokeWidth="3" />
                            <circle
                                cx="18" cy="18" r="15.9" fill="none" strokeWidth="3" strokeLinecap="round"
                                className={pct >= 80 ? "stroke-emerald-500" : pct >= 50 ? "stroke-amber-500" : "stroke-rose-500"}
                                strokeDasharray={`${pct} 100`}
                            />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-3xl font-black">{score}/{questions.length}</span>
                        </div>
                    </div>
                    <h3 className="flex items-center justify-center gap-2 text-2xl font-bold">
                        <Award className="h-6 w-6 text-amber-500" /> {verdict}
                    </h3>
                    <button onClick={restart} className="mx-auto mt-6 flex items-center gap-2 rounded-full px-4 py-2 font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800">
                        <RotateCcw className="h-4 w-4" /> Retake quiz
                    </button>
                </div>

                {missed.length > 0 && (
                    <div className="space-y-3">
                        <h4 className="font-bold">Review what you missed</h4>
                        {missed.map(({ qq, i }) => (
                            <div key={i} className="rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
                                <p className="font-semibold">{qq.question}</p>
                                <p className="mt-2 flex gap-2 text-sm text-emerald-700 dark:text-emerald-400">
                                    <CheckCircle2 className="h-4 w-4 shrink-0 translate-y-0.5" /> {qq.options[qq.correctIndex]}
                                </p>
                                <p className="mt-1 text-sm text-zinc-500">{qq.explanation}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-2xl space-y-5">
            <div className="flex items-center gap-3">
                {questions.map((qq, i) => {
                    const a = answers[i];
                    return (
                        <div
                            key={i}
                            className={cn(
                                "h-2 flex-1 rounded-full",
                                a === null ? (i === current ? "bg-zinc-400" : "bg-zinc-200 dark:bg-zinc-800") : a === qq.correctIndex ? "bg-emerald-500" : "bg-rose-500"
                            )}
                        />
                    );
                })}
            </div>

            <div key={current} className="animate-slide-up rounded-3xl border border-zinc-200 bg-white p-6 md:p-8 dark:border-zinc-800 dark:bg-zinc-900">
                <div className="mb-4 flex items-center gap-2 text-sm">
                    <span className="font-semibold text-zinc-500">
                        Question {current + 1} of {questions.length}
                    </span>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-bold capitalize", DIFFICULTY[q.difficulty])}>{q.difficulty}</span>
                </div>
                <h3 className="mb-6 text-xl font-bold leading-snug md:text-2xl">{q.question}</h3>

                <div className="space-y-3">
                    {q.options.map((opt, i) => {
                        const isCorrect = answered && i === q.correctIndex;
                        const isWrong = answered && i === picked && i !== q.correctIndex;
                        return (
                            <button
                                key={i}
                                onClick={() => pick(i)}
                                disabled={answered}
                                className={cn(
                                    "flex w-full items-center gap-3 rounded-2xl border-2 p-4 text-left transition",
                                    !answered && "border-zinc-200 hover:border-primary-blue hover:bg-primary-blue/5 dark:border-zinc-700",
                                    answered && !isCorrect && !isWrong && "border-zinc-100 opacity-50 dark:border-zinc-800",
                                    isCorrect && "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30",
                                    isWrong && "border-rose-500 bg-rose-50 dark:bg-rose-950/30"
                                )}
                            >
                                <span
                                    className={cn(
                                        "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                                        isCorrect ? "bg-emerald-500 text-white" : isWrong ? "bg-rose-500 text-white" : "bg-zinc-100 dark:bg-zinc-800"
                                    )}
                                >
                                    {String.fromCharCode(65 + i)}
                                </span>
                                <span className="flex-1 font-medium">{opt}</span>
                                {isCorrect && <CheckCircle2 className="h-5 w-5 text-emerald-500" />}
                                {isWrong && <XCircle className="h-5 w-5 text-rose-500" />}
                            </button>
                        );
                    })}
                </div>

                {answered && (
                    <div className="mt-6 animate-slide-up space-y-4">
                        <div
                            className={cn(
                                "rounded-2xl p-4",
                                picked === q.correctIndex ? "bg-emerald-50 dark:bg-emerald-950/30" : "bg-rose-50 dark:bg-rose-950/30"
                            )}
                        >
                            <p className="font-bold">{picked === q.correctIndex ? "Correct!" : "Not quite."}</p>
                            <p className="mt-1 text-zinc-600 dark:text-zinc-300">{q.explanation}</p>
                        </div>
                        <button
                            onClick={next}
                            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 py-3.5 font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-zinc-900"
                        >
                            {current < questions.length - 1 ? "Next question" : "See my score"} <ArrowRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
