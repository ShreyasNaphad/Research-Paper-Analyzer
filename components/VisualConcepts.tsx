"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface Concept {
    id: string;
    label: string;
    x: number;
    y: number;
    color: string;
}

interface VisualConceptsProps {
    title: string;
    mainConcept: string;
    relatedConcepts: string[];
}

export const VisualConcepts: React.FC<VisualConceptsProps> = ({
    title,
    mainConcept,
    relatedConcepts
}) => {
    // Simple layout logic for a radial mind map
    const centerX = 50;
    const centerY = 50;
    const radius = 35;

    const concepts: Concept[] = [
        { id: "main", label: mainConcept, x: centerX, y: centerY, color: "var(--color-primary-blue)" },
        ...relatedConcepts.slice(0, 6).map((label, i) => {
            const angle = (i * (360 / Math.min(relatedConcepts.length, 6))) * (Math.PI / 180);
            return {
                id: `rel-${i}`,
                label,
                x: centerX + radius * Math.cos(angle),
                y: centerY + radius * Math.sin(angle),
                color: i % 2 === 0 ? "var(--color-accent-purple)" : "var(--color-primary-blue)"
            };
        })
    ];

    return (
        <div className="w-full max-w-4xl mx-auto py-12 px-4 animate-fade-in">
            <div className="text-center mb-10">
                <h2 className="text-2xl font-bold tracking-tight mb-2">{title}</h2>
                <p className="text-zinc-500 dark:text-zinc-400">Interactive Concept Map</p>
            </div>

            <div className="relative aspect-square md:aspect-video bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-100 dark:border-zinc-800 shadow-inner overflow-hidden">
                {/* Background Grid */}
                <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.05] pointer-events-none"
                    style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '20px 20px' }} />

                <svg className="absolute inset-0 w-full h-full pointer-events-none">
                    {concepts.slice(1).map((concept) => (
                        <line
                            key={`line-${concept.id}`}
                            x1={`${centerX}%`}
                            y1={`${centerY}%`}
                            x2={`${concept.x}%`}
                            y2={`${concept.y}%`}
                            stroke="currentColor"
                            strokeWidth="2"
                            className="text-zinc-200 dark:text-zinc-800 animate-fade-in"
                            strokeDasharray="4 4"
                        />
                    ))}
                </svg>

                {concepts.map((concept) => (
                    <div
                        key={concept.id}
                        className={cn(
                            "absolute -translate-x-1/2 -translate-y-1/2 p-4 rounded-2xl shadow-lg transition-all duration-300 hover:scale-110 cursor-default animate-slide-up",
                            concept.id === "main"
                                ? "bg-primary-blue text-white z-10 px-8 py-6 text-lg font-bold"
                                : "bg-white dark:bg-zinc-800 border border-zinc-100 dark:border-zinc-700 text-sm font-medium"
                        )}
                        style={{
                            left: `${concept.x}%`,
                            top: `${concept.y}%`,
                            boxShadow: concept.id === "main" ? '0 10px 30px -10px var(--color-primary-blue)' : undefined
                        }}
                    >
                        {concept.label}
                    </div>
                ))}
            </div>
        </div>
    );
};
