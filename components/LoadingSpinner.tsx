"use client";

import React from "react";
import { Loader2, Sparkles } from "lucide-react";

export const LoadingSpinner = () => {
    return (
        <div className="flex flex-col items-center justify-center space-y-6 py-12 animate-fade-in">
            <div className="relative">
                {/* Pulsing Backlight */}
                <div className="absolute inset-0 bg-primary-blue/20 rounded-full blur-2xl animate-pulse-slow scale-150" />

                {/* Main Spinner */}
                <div className="relative p-8 bg-white dark:bg-zinc-900 rounded-full shadow-xl border border-zinc-100 dark:border-zinc-800">
                    <Loader2 className="w-12 h-12 text-primary-blue animate-spin" strokeWidth={1.5} />

                    {/* Decorative Sparkle */}
                    <div className="absolute top-1 right-1">
                        <Sparkles className="w-5 h-5 text-accent-purple animate-pulse" />
                    </div>
                </div>
            </div>

            <div className="text-center space-y-2">
                <h3 className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-accent-purple">
                    Analyzing paper...
                </h3>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 font-medium">
                    Our AI is extracting insights and preparing your summary.
                </p>
            </div>
        </div>
    );
};
