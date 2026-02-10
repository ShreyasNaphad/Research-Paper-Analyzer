"use client";

import React, { useState } from "react";
import { FileUpload } from "@/components/FileUpload";
import { PaperSummary } from "@/components/PaperSummary";
import { KeyInsights } from "@/components/KeyInsights";
import { SimplifiedExplanation } from "@/components/SimplifiedExplanation";
import { Quiz } from "@/components/Quiz";
import { PaperAnalysis } from "@/types";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { BookOpen, RefreshCw, AlertCircle } from "lucide-react";
import Link from "next/link";

import { LoadingSpinner } from "@/components/LoadingSpinner";
import { VisualConcepts } from "@/components/VisualConcepts";

export default function AnalyzePage() {
    const [analysis, setAnalysis] = useState<PaperAnalysis | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleFileSelect = async (file: File) => {
        // Check file size (10MB limit)
        if (file.size > 10 * 1024 * 1024) {
            setError("File is too large. Please upload a PDF under 10MB.");
            return;
        }

        setIsLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append("file", file);

        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                body: formData,
            });

            const contentType = response.headers.get("content-type");
            if (!response.ok) {
                if (contentType && contentType.includes("application/json")) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || "Failed to analyze paper.");
                } else {
                    const text = await response.text();
                    console.error("Non-JSON error response:", text.substring(0, 200));
                    throw new Error(`Server error (${response.status}). Please check if the server is running correctly.`);
                }
            }

            if (!contentType || !contentType.includes("application/json")) {
                const text = await response.text();
                console.error("Unexpected non-JSON response:", text.substring(0, 200));
                throw new Error("Received an invalid response from the server. Please try again.");
            }

            const data: PaperAnalysis = await response.json();
            setAnalysis(data);
        } catch (err: any) {
            console.error("Fetch Error:", err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleReset = () => {
        setAnalysis(null);
        setError(null);
    };

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-black">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center space-x-2">
                        <div className="w-8 h-8 bg-gradient-to-br from-primary-blue to-accent-purple rounded-lg flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">Researched</span>
                    </Link>
                    {analysis && (
                        <Button variant="outline" size="sm" onClick={handleReset} className="rounded-full">
                            <RefreshCw className="w-4 h-4 mr-2" />
                            New Analysis
                        </Button>
                    )}
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 py-8 md:py-12">
                {!analysis ? (
                    <div className="flex flex-col items-center justify-center space-y-12 py-20">
                        <div className="text-center space-y-4 max-w-2xl">
                            <h1 className="text-4xl font-bold tracking-tight">
                                Analyze your research paper
                            </h1>
                            <p className="text-lg text-zinc-500 dark:text-zinc-400">
                                Upload a PDF to get an AI-driven breakdown of the methodology,
                                results, and key takeaways, plus an interactive quiz.
                            </p>
                        </div>

                        <FileUpload onFileSelect={handleFileSelect} isLoading={isLoading} />

                        {isLoading && <LoadingSpinner />}

                        {error && (
                            <div className="w-full max-w-2xl animate-slide-up">
                                <Card className="border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-950/10">
                                    <CardContent className="p-6 flex items-center space-x-4">
                                        <div className="p-3 rounded-full bg-red-100 dark:bg-red-900/20 text-red-600 dark:text-red-400">
                                            <AlertCircle className="w-6 h-6" />
                                        </div>
                                        <div className="flex-1">
                                            <h4 className="font-bold text-red-800 dark:text-red-300">Analysis Failed</h4>
                                            <p className="text-sm text-red-600 dark:text-red-400 font-medium">{error}</p>
                                        </div>
                                        <Button variant="outline" size="sm" onClick={() => setError(null)} className="border-red-200 hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/30">
                                            Dismiss
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-24 pb-24 animate-fade-in">
                        {/* Summary Section */}
                        <section className="space-y-4">
                            <div className="text-center space-y-2 mb-8">
                                <span className="text-sm font-black uppercase tracking-[0.2em] text-primary-blue/60">Phase 1</span>
                                <h2 className="text-3xl font-bold italic">Core Comprehension</h2>
                            </div>
                            <PaperSummary analysis={analysis} />
                        </section>

                        {/* Visual Mind Map */}
                        <section>
                            <div className="text-center space-y-2 mb-8">
                                <span className="text-sm font-black uppercase tracking-[0.2em] text-accent-purple/60">Phase 2</span>
                                <h2 className="text-3xl font-bold italic">Visual Logic</h2>
                            </div>
                            <VisualConcepts
                                title="Conceptual Mind Map"
                                mainConcept={analysis.fieldOfStudy || "Research Area"}
                                relatedConcepts={analysis.keyInsights}
                            />
                        </section>

                        {/* Key Insights Grid */}
                        <section className="space-y-4">
                            <div className="text-center space-y-2 mb-8">
                                <span className="text-sm font-black uppercase tracking-[0.2em] text-primary-blue/60">Phase 3</span>
                                <h2 className="text-3xl font-bold italic">Deep Takeaways</h2>
                            </div>
                            <KeyInsights insights={analysis.keyInsights} />
                        </section>

                        {/* Simplified Explanation */}
                        <section className="space-y-4">
                            <div className="text-center space-y-2 mb-8">
                                <span className="text-sm font-black uppercase tracking-[0.2em] text-accent-purple/60">Phase 4</span>
                                <h2 className="text-3xl font-bold italic">The Big Picture</h2>
                            </div>
                            <SimplifiedExplanation explanation={analysis.summary} />
                        </section>

                        {/* Quiz Section */}
                        <section className="space-y-4 py-12 border-t border-zinc-200 dark:border-zinc-800">
                            <div className="text-center space-y-2 mb-8">
                                <span className="text-sm font-black uppercase tracking-[0.2em] text-primary-blue/60">Phase 5</span>
                                <h2 className="text-3xl font-bold italic">Knowledge Mastery</h2>
                                <p className="text-zinc-500">How much do you really remember?</p>
                            </div>
                            <Quiz questions={analysis.quiz} />
                        </section>

                        <div className="flex justify-center pt-8">
                            <Button onClick={handleReset} variant="outline" size="lg" className="rounded-full px-12 font-bold tracking-tight">
                                Analyze Another Paper
                            </Button>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
