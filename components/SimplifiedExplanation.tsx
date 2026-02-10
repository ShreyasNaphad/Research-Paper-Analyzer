"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import { Card, CardContent } from "./ui/Card";

interface SimplifiedExplanationProps {
    explanation: string;
}

export const SimplifiedExplanation: React.FC<SimplifiedExplanationProps> = ({ explanation }) => {
    return (
        <div className="w-full max-w-4xl mx-auto animate-fade-in">
            <Card gradientBorder className="overflow-hidden shadow-xl" hoverEffect>
                <CardContent className="p-0">
                    <div className="bg-gradient-to-br from-primary-blue/5 via-white to-accent-purple/5 dark:from-primary-blue/10 dark:via-zinc-950 dark:to-accent-purple/10 p-8 md:p-12">
                        <div className="flex items-center space-x-3 mb-6">
                            <Sparkles className="w-6 h-6 text-accent-purple animate-pulse" />
                            <h3 className="text-xl font-bold tracking-tight text-accent-purple">
                                The Simple Breakdowns
                            </h3>
                        </div>

                        <div className="prose dark:prose-invert max-w-none">
                            <p className="text-xl md:text-2xl leading-relaxed font-medium text-zinc-800 dark:text-zinc-200">
                                {explanation}
                            </p>
                        </div>

                        <div className="mt-8 flex items-center space-x-4">
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent" />
                            <span className="text-xs font-bold uppercase tracking-widest text-zinc-400">
                                Simplified for clarity
                            </span>
                            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-zinc-200 dark:via-zinc-800 to-transparent" />
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};
