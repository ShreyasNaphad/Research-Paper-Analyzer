"use client";

import { ArrowRight, ArrowDown, Network, Workflow } from "lucide-react";
import type { PaperAnalysis, ConceptBranch, MethodStep } from "@/types";

const PALETTE = ["#2563eb", "#7c3aed", "#db2777", "#059669", "#d97706", "#0891b2"];

/* ---------- Concept map: left-to-right tree drawn in SVG (desktop) ---------- */

const ROW = 56;
const COL = { center: { x: 10, w: 210 }, branch: { x: 300, w: 220 }, child: { x: 600, w: 350 } };

function ConceptTree({ center, branches }: { center: string; branches: ConceptBranch[] }) {
    // Each child gets its own row; branches sit at the middle of their children.
    let row = 0;
    const laid = branches.map((b, bi) => {
        const kids = (b.children.length ? b.children : [""]).map((label) => ({ label, y: 24 + ROW * row++ + ROW / 2 }));
        const y = kids.reduce((n, k) => n + k.y, 0) / kids.length;
        return { ...b, color: PALETTE[bi % PALETTE.length], y, kids: kids.filter((k) => k.label) };
    });
    const height = row * ROW + 48;
    const cy = height / 2;
    const curve = (x1: number, y1: number, x2: number, y2: number) => {
        const mx = (x1 + x2) / 2;
        return `M${x1},${y1} C${mx},${y1} ${mx},${y2} ${x2},${y2}`;
    };

    return (
        <svg viewBox={`0 0 960 ${height}`} className="w-full" role="img" aria-label={`Concept map of ${center}`}>
            {laid.map((b, i) => (
                <g key={i}>
                    <path
                        d={curve(COL.center.x + COL.center.w, cy, COL.branch.x, b.y)}
                        fill="none"
                        stroke={b.color}
                        strokeOpacity={0.45}
                        strokeWidth={3}
                    />
                    {b.kids.map((k, j) => (
                        <path
                            key={j}
                            d={curve(COL.branch.x + COL.branch.w, b.y, COL.child.x, k.y)}
                            fill="none"
                            stroke={b.color}
                            strokeOpacity={0.35}
                            strokeWidth={2}
                        />
                    ))}
                </g>
            ))}

            <foreignObject x={COL.center.x} y={cy - 50} width={COL.center.w} height={100}>
                <div className="flex h-full items-center justify-center rounded-2xl bg-gradient-to-br from-primary-blue to-accent-purple p-3 text-center text-lg font-bold leading-tight text-white shadow-lg">
                    {center}
                </div>
            </foreignObject>

            {laid.map((b, i) => (
                <g key={i}>
                    <foreignObject x={COL.branch.x} y={b.y - 22} width={COL.branch.w} height={44}>
                        <div
                            className="flex h-full items-center justify-center rounded-xl px-3 text-center text-[15px] font-bold leading-tight text-white"
                            style={{ background: b.color }}
                        >
                            {b.label}
                        </div>
                    </foreignObject>
                    {b.kids.map((k, j) => (
                        <foreignObject key={j} x={COL.child.x} y={k.y - 20} width={COL.child.w} height={40}>
                            <div
                                className="flex h-full items-center rounded-lg border-l-4 bg-zinc-50 px-3 text-sm font-medium leading-tight text-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
                                style={{ borderColor: b.color }}
                            >
                                {k.label}
                            </div>
                        </foreignObject>
                    ))}
                </g>
            ))}
        </svg>
    );
}

/* Same map as a simple nested list for small screens */
function ConceptList({ center, branches }: { center: string; branches: ConceptBranch[] }) {
    return (
        <div className="space-y-3">
            <div className="rounded-2xl bg-gradient-to-br from-primary-blue to-accent-purple p-4 text-center text-lg font-bold text-white">
                {center}
            </div>
            {branches.map((b, i) => (
                <div key={i} className="rounded-xl border-l-4 bg-zinc-50 p-3 dark:bg-zinc-800/60" style={{ borderColor: PALETTE[i % PALETTE.length] }}>
                    <div className="font-bold" style={{ color: PALETTE[i % PALETTE.length] }}>
                        {b.label}
                    </div>
                    <ul className="mt-1 space-y-1 text-sm text-zinc-600 dark:text-zinc-300">
                        {b.children.map((c, j) => (
                            <li key={j}>• {c}</li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}

/* ---------- Method flow ---------- */

function MethodFlow({ steps }: { steps: MethodStep[] }) {
    return (
        <ol className="flex flex-col gap-2 lg:flex-row lg:items-stretch">
            {steps.map((s, i) => (
                <li key={i} className="flex flex-col items-center gap-2 lg:flex-1 lg:flex-row">
                    <div
                        className="w-full flex-1 animate-slide-up rounded-2xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-900 lg:h-full"
                        style={{ animationDelay: `${i * 90}ms`, animationFillMode: "backwards" }}
                    >
                        <div
                            className="mb-3 flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white"
                            style={{ background: PALETTE[i % PALETTE.length] }}
                        >
                            {i + 1}
                        </div>
                        <div className="font-bold leading-tight">{s.title}</div>
                        <p className="mt-1 text-sm leading-snug text-zinc-500 dark:text-zinc-400">{s.detail}</p>
                    </div>
                    {i < steps.length - 1 && (
                        <>
                            <ArrowDown className="h-5 w-5 shrink-0 text-zinc-300 lg:hidden dark:text-zinc-600" />
                            <ArrowRight className="hidden h-5 w-5 shrink-0 text-zinc-300 lg:block dark:text-zinc-600" />
                        </>
                    )}
                </li>
            ))}
        </ol>
    );
}

export function VisualStep({ analysis }: { analysis: PaperAnalysis }) {
    const { conceptMap, methodSteps } = analysis;
    return (
        <div className="space-y-10">
            <section>
                <h3 className="mb-1 flex items-center gap-2 text-lg font-bold">
                    <Network className="h-5 w-5 text-primary-blue" /> Concept map
                </h3>
                <p className="mb-4 text-sm text-zinc-500">How the paper&apos;s ideas connect, from the core idea outwards.</p>
                <div className="rounded-3xl border border-zinc-200 bg-white p-4 md:p-6 dark:border-zinc-800 dark:bg-zinc-900">
                    <div className="hidden md:block">
                        <ConceptTree center={conceptMap.center} branches={conceptMap.branches} />
                    </div>
                    <div className="md:hidden">
                        <ConceptList center={conceptMap.center} branches={conceptMap.branches} />
                    </div>
                </div>
            </section>

            {methodSteps.length > 0 && (
                <section>
                    <h3 className="mb-1 flex items-center gap-2 text-lg font-bold">
                        <Workflow className="h-5 w-5 text-accent-purple" /> How it works
                    </h3>
                    <p className="mb-4 text-sm text-zinc-500">The method, step by step.</p>
                    <MethodFlow steps={methodSteps} />
                </section>
            )}
        </div>
    );
}
