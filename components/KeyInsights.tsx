"use client";

import React from "react";
import { Lightbulb } from "lucide-react";
import { Card, CardContent } from "./ui/Card";
import { cn } from "@/lib/utils";

interface KeyInsightsProps {
    insights: string[];
}

export const KeyInsights: React.FC<KeyInsightsProps> = ({ insights }) => {
    return (
        <div className="w-full max-w-6xl mx-auto space-y-8 animate-fade-in">
            <div className="flex items-center space-x-3 mb-6 px-4">
                <div className="p-2 rounded-lg bg-primary-blue/10">
                    <Lightbulb className="w-6 h-6 text-primary-blue" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">Key Research Insights</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {insights.map((insight, index) => (
                    <Card
                        key={index}
                        hoverEffect
                        className="group relative overflow-hidden bg-white dark:bg-zinc-900 border-zinc-100 dark:border-zinc-800 animate-slide-up"
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary-blue to-accent-purple opacity-50 group-hover:opacity-100 transition-opacity" />
                        <CardContent className="p-6">
                            <div className="flex items-start space-x-4">
                                <div className="mt-1 flex-shrink-0">
                                    <div className="w-8 h-8 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center group-hover:bg-primary-blue/10 transition-colors">
                                        <span className="text-sm font-bold text-zinc-400 group-hover:text-primary-blue">
                                            {index + 1}
                                        </span>
                                    </div>
                                </div>
                                <p className="text-zinc-700 dark:text-zinc-300 leading-relaxed font-medium">
                                    {insight}
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>
        </div>
    );
};
