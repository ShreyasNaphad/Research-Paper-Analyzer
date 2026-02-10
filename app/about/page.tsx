import React from "react";
import {
    Zap,
    Search,
    BrainCircuit,
    FileCheck,
    ShieldCheck,
    GraduationCap,
    Sparkles,
    BookOpen
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import Link from "next/link";

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-black pt-24 pb-20">
            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-4 py-20 text-center space-y-8 animate-fade-in">
                <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-primary-blue/5 border border-primary-blue/10 text-primary-blue text-sm font-bold uppercase tracking-widest">
                    <BookOpen className="w-4 h-4" />
                    <span>Our Mission</span>
                </div>
                <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-tight">
                    Democratizing Academic <br /> Knowledge with <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-accent-purple">AI Intelligence.</span>
                </h1>
                <p className="max-w-3xl mx-auto text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    Researched AI was built to solve a simple problem: there are too many papers and too little time.
                    We use state-of-the-art LLMs to help students and researchers get to the core of any paper in seconds.
                </p>
            </section>

            {/* Feature Grid */}
            <section className="max-w-7xl mx-auto px-4 py-24 border-y border-zinc-100 dark:border-zinc-900">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold mb-4">Key Features for Students</h2>
                    <div className="w-20 h-1.5 bg-gradient-to-r from-primary-blue to-accent-purple mx-auto rounded-full" />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AboutCard
                        icon={<Search className="w-6 h-6" />}
                        title="Instant Extraction"
                        description="Our engine identifies methodology, sample sizes, and key results so you don't have to hunt for them."
                    />
                    <AboutCard
                        icon={<BrainCircuit className="w-6 h-6" />}
                        title="Concept Mapping"
                        description="Visualize the core ideas of a paper with interactive mind maps that connect complex concepts."
                    />
                    <AboutCard
                        icon={<Zap className="w-6 h-6" />}
                        title="Simplified Language"
                        description="Need it explained like you're five? Our 'Simplified' mode breaks down jargon into plain English."
                    />
                    <AboutCard
                        icon={<FileCheck className="w-6 h-6" />}
                        title="Interactive Quizzes"
                        description="Verify your understanding with custom-generated quizzes based on the specific paper you uploaded."
                    />
                    <AboutCard
                        icon={<ShieldCheck className="w-6 h-6" />}
                        title="Reliable Sources"
                        description="We prioritize accuracy by grounding our AI analysis strictly in the provided paper text."
                    />
                    <AboutCard
                        icon={<GraduationCap className="w-6 h-6" />}
                        title="Study Companion"
                        description="The perfect tool for literature reviews, exam preparation, and staying up to date with research."
                    />
                </div>
            </section>

            {/* Benefits Section */}
            <section className="max-w-5xl mx-auto px-4 py-32 text-center space-y-12">
                <div className="space-y-4">
                    <h2 className="text-4xl font-bold">Ready to master your next paper?</h2>
                    <p className="text-zinc-500 text-lg">Join thousands of students who are reclaiming their study time.</p>
                </div>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
                    <Link href="/analyze" className="w-full sm:w-auto">
                        <Button size="lg" className="w-full px-12 rounded-full text-lg shadow-xl shadow-primary-blue/20">
                            Start Free Analysis
                            <Sparkles className="w-5 h-5 ml-2" />
                        </Button>
                    </Link>
                    <Link href="/" className="w-full sm:w-auto">
                        <Button variant="outline" size="lg" className="w-full px-12 rounded-full text-lg font-bold">
                            Return Home
                        </Button>
                    </Link>
                </div>
            </section>
        </div>
    );
}

function AboutCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
    return (
        <Card hoverEffect className="p-8 group">
            <div className="w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-primary-gray group-hover:bg-primary-blue/10 group-hover:text-primary-blue transition-all duration-300 mb-6">
                {icon}
            </div>
            <h3 className="text-xl font-bold mb-3">{title}</h3>
            <p className="text-zinc-500 dark:text-zinc-400 leading-relaxed text-sm italic">
                {description}
            </p>
        </Card>
    );
}
