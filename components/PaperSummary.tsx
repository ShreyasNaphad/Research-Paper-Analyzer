"use client";

import React, { useState } from "react";
import { PaperAnalysis } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/Card";
import { cn } from "@/lib/utils";
import ReactMarkdown from "react-markdown";

interface PaperSummaryProps {
    analysis: PaperAnalysis;
}

export const PaperSummary: React.FC<PaperSummaryProps> = ({ analysis }) => {
    const [activeTab, setActiveTab] = useState<"quick" | "detailed">("quick");

    return (
        <Card gradientBorder className="w-full max-w-4xl mx-auto animate-fade-in" hoverEffect>
            <CardHeader className="border-b dark:border-zinc-800">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <CardTitle className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-accent-purple">
                        {analysis.title}
                    </CardTitle>
                    <div className="flex p-1 bg-zinc-100 dark:bg-zinc-900 rounded-lg">
                        <button
                            onClick={() => setActiveTab("quick")}
                            className={cn(
                                "px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200",
                                activeTab === "quick"
                                    ? "bg-white dark:bg-zinc-800 shadow-sm text-black dark:text-white"
                                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            )}
                        >
                            Quick Summary
                        </button>
                        <button
                            onClick={() => setActiveTab("detailed")}
                            className={cn(
                                "px-4 py-1.5 text-sm font-medium rounded-md transition-all duration-200",
                                activeTab === "detailed"
                                    ? "bg-white dark:bg-zinc-800 shadow-sm text-black dark:text-white"
                                    : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                            )}
                        >
                            Detailed Summary
                        </button>
                    </div>
                </div>
            </CardHeader>

            <CardContent className="pt-6">
                <div className="animate-fade-in">
                    {activeTab === "quick" ? (
                        <div className="space-y-6">
                            <section className="space-y-3">
                                <h4 className="text-sm font-semibold uppercase tracking-wider text-primary-blue">TL;DR</h4>
                                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed text-lg italic">
                                    "{analysis.summary}"
                                </p>
                            </section>

                            <section className="space-y-3">
                                <h4 className="text-sm font-semibold uppercase tracking-wider text-accent-purple">Key Insights</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    {analysis.keyInsights.map((insight, index) => (
                                        <div
                                            key={index}
                                            className="p-4 rounded-xl border border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 hover:border-primary-blue/30 transition-colors"
                                        >
                                            <span className="text-zinc-700 dark:text-zinc-300">{insight}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    ) : (
                        <div className="space-y-8 prose dark:prose-invert max-w-none">
                            {analysis.methodology && (
                                <section>
                                    <h4 className="text-lg font-bold text-primary-blue mb-2">Methodology</h4>
                                    <ReactMarkdown>{analysis.methodology}</ReactMarkdown>
                                </section>
                            )}
                            {analysis.results && (
                                <section>
                                    <h4 className="text-lg font-bold text-primary-blue mb-2">Key Results</h4>
                                    <ReactMarkdown>{analysis.results}</ReactMarkdown>
                                </section>
                            )}
                            {analysis.conclusions && (
                                <section>
                                    <h4 className="text-lg font-bold text-primary-blue mb-2">Conclusion</h4>
                                    <ReactMarkdown>{analysis.conclusions}</ReactMarkdown>
                                </section>
                            )}
                            {analysis.limitations && analysis.limitations.length > 0 && (
                                <section>
                                    <h4 className="text-lg font-bold text-accent-purple mb-2">Limitations</h4>
                                    <ul className="list-disc pl-5 space-y-1">
                                        {analysis.limitations.map((limit, i) => (
                                            <li key={i} className="text-zinc-700 dark:text-zinc-300">{limit}</li>
                                        ))}
                                    </ul>
                                </section>
                            )}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
};
