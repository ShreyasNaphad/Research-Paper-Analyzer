"use client";

import React, { useState } from "react";
import { QuizQuestion } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "./ui/Card";
import { Button } from "./ui/Button";
import { CheckCircle2, XCircle, Award, ArrowRight, RefreshCcw } from "lucide-react";
import { cn } from "@/lib/utils";

interface QuizProps {
    questions: QuizQuestion[];
}

export const Quiz: React.FC<QuizProps> = ({ questions }) => {
    const [currentStep, setCurrentStep] = useState(0);
    const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
    const [isAnswered, setIsAnswered] = useState(false);
    const [score, setScore] = useState(0);
    const [showResults, setShowResults] = useState(false);

    const currentQuestion = questions[currentStep];

    const handleAnswerSelect = (option: string) => {
        if (isAnswered) return;
        setSelectedAnswer(option);
    };

    const handleCheckAnswer = () => {
        if (!selectedAnswer) return;
        setIsAnswered(true);
        if (selectedAnswer === currentQuestion.correctAnswer) {
            setScore(prev => prev + 1);
        }
    };

    const handleNextQuestion = () => {
        if (currentStep < questions.length - 1) {
            setCurrentStep(prev => prev + 1);
            setSelectedAnswer(null);
            setIsAnswered(false);
        } else {
            setShowResults(true);
        }
    };

    const resetQuiz = () => {
        setCurrentStep(0);
        setSelectedAnswer(null);
        setIsAnswered(false);
        setScore(0);
        setShowResults(false);
    };

    if (showResults) {
        return (
            <Card gradientBorder className="w-full max-w-2xl mx-auto text-center animate-fade-in" hoverEffect>
                <CardContent className="p-12 flex flex-col items-center">
                    <div className="p-4 rounded-full bg-accent-purple/10 mb-6">
                        <Award className="w-12 h-12 text-accent-purple" />
                    </div>
                    <CardTitle className="text-3xl font-bold mb-2">Quiz Completed!</CardTitle>
                    <p className="text-zinc-500 dark:text-zinc-400 mb-8">
                        You scored {score} out of {questions.length} correct.
                    </p>

                    <div className="w-full h-4 bg-zinc-100 dark:bg-zinc-800 rounded-full mb-12 overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-primary-blue to-accent-purple transition-all duration-1000"
                            style={{ width: `${(score / questions.length) * 100}%` }}
                        />
                    </div>

                    <Button onClick={resetQuiz} variant="secondary" className="group">
                        <RefreshCcw className="w-4 h-4 mr-2 group-hover:rotate-180 transition-transform duration-500" />
                        Try Again
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6 animate-fade-in">
            {/* Progress Header */}
            <div className="flex items-center justify-between px-2">
                <span className="text-sm font-semibold text-zinc-500">
                    Question {currentStep + 1} of {questions.length}
                </span>
                <div className="flex-1 max-w-[200px] h-2 bg-zinc-100 dark:bg-zinc-800 rounded-full mx-4 overflow-hidden">
                    <div
                        className="h-full bg-primary-blue transition-all duration-300"
                        style={{ width: `${((currentStep + 1) / questions.length) * 100}%` }}
                    />
                </div>
            </div>

            <Card className="border-zinc-100 dark:border-zinc-800 overflow-hidden" hoverEffect>
                <CardHeader className="bg-zinc-50/50 dark:bg-zinc-900/50 pb-8">
                    <CardTitle className="text-xl md:text-2xl leading-relaxed">
                        {currentQuestion.question}
                    </CardTitle>
                </CardHeader>

                <CardContent className="p-6 space-y-3">
                    {currentQuestion.options.map((option, index) => {
                        const isSelected = selectedAnswer === option;
                        const isCorrect = isAnswered && option === currentQuestion.correctAnswer;
                        const isWrong = isAnswered && isSelected && option !== currentQuestion.correctAnswer;

                        return (
                            <button
                                key={index}
                                onClick={() => handleAnswerSelect(option)}
                                disabled={isAnswered}
                                className={cn(
                                    "w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between group",
                                    !isAnswered && !isSelected && "border-zinc-100 dark:border-zinc-800 hover:border-primary-blue/30 hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50",
                                    !isAnswered && isSelected && "border-primary-blue bg-primary-blue/5 shadow-sm",
                                    isCorrect && "border-green-500 bg-green-500/5 text-green-700 dark:text-green-400",
                                    isWrong && "border-red-500 bg-red-500/5 text-red-700 dark:text-red-400"
                                )}
                            >
                                <span className="font-medium">{option}</span>
                                {isCorrect && <CheckCircle2 className="w-5 h-5 text-green-500" />}
                                {isWrong && <XCircle className="w-5 h-5 text-red-500" />}
                            </button>
                        );
                    })}
                </CardContent>

                <CardFooter className="p-6 pt-0 flex flex-col items-stretch space-y-4">
                    <div className="h-px bg-zinc-100 dark:border-zinc-800 w-full mb-4" />

                    {isAnswered ? (
                        <div className="space-y-4 animate-slide-up">
                            <div className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800">
                                <p className="text-sm font-semibold text-primary-blue uppercase tracking-widest mb-1">Explanation</p>
                                <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed italic">
                                    {currentQuestion.explanation}
                                </p>
                            </div>
                            <Button onClick={handleNextQuestion} className="w-full">
                                {currentStep < questions.length - 1 ? "Next Question" : "View Results"}
                                <ArrowRight className="w-4 h-4 ml-2" />
                            </Button>
                        </div>
                    ) : (
                        <Button
                            onClick={handleCheckAnswer}
                            disabled={!selectedAnswer}
                            className="w-full"
                            variant={selectedAnswer ? "primary" : "outline"}
                        >
                            Check Answer
                        </Button>
                    )}
                </CardFooter>
            </Card>
        </div>
    );
};
