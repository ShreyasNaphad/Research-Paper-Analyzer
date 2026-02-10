import Link from "next/link";
import { BookOpen, Sparkles, Brain, Zap, ArrowRight, Shield } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-black overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 bg-white/80 dark:bg-black/80 backdrop-blur-md border-b border-zinc-100 dark:border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-blue to-accent-purple rounded-lg flex items-center justify-center">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-black to-zinc-500 dark:from-white dark:to-zinc-500">
                Researched
              </span>
            </div>
            <Link href="/analyze">
              <Button variant="primary" size="sm" className="rounded-full">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      <main className="flex-1 pt-24">
        {/* Hero Section */}
        <section className="relative px-4 pt-20 pb-32 md:pt-32 md:pb-48 overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10">
            <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary-blue/10 rounded-full blur-[120px] animate-pulse" />
            <div className="absolute bottom-[10%] right-[-10%] w-[40%] h-[40%] bg-accent-purple/10 rounded-full blur-[120px] animate-pulse" />
          </div>

          <div className="max-w-5xl mx-auto text-center space-y-8 animate-fade-in">
            <div className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-zinc-50 dark:bg-zinc-900 border border-zinc-100 dark:border-zinc-800 text-sm font-medium text-zinc-600 dark:text-zinc-400">
              <Sparkles className="w-4 h-4 text-accent-purple" />
              <span>AI-Powered Paper Analysis</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-black dark:text-white leading-[1.1]">
              Read complex papers <br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-primary-blue to-accent-purple">
                in seconds, not hours.
              </span>
            </h1>

            <p className="max-w-2xl mx-auto text-xl text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Upload any research paper and get a simplified breakdown, key insights,
              and an interactive quiz to test your understanding.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/analyze" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto rounded-full px-8 text-lg font-semibold group shadow-lg shadow-primary-blue/20">
                  Start Analyzing
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Button variant="outline" size="lg" className="w-full sm:w-auto rounded-full px-8 text-lg font-semibold">
                See Examples
              </Button>
            </div>
          </div>
        </section>

        {/* Feature Cards */}
        <section className="max-w-7xl mx-auto px-4 py-24 border-t border-zinc-100 dark:border-zinc-900">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              icon={<Brain className="w-6 h-6" />}
              title="Intelligent Summaries"
              description="Claude 3.5 Sonnet extracts the core methodology and results, presenting them in a clear, digestible format."
              delay="0ms"
            />
            <FeatureCard
              icon={<Zap className="w-6 h-6" />}
              title="Quick Insights"
              description="Get the most important takeaways instantly. No need to skim through pages of technical jargon."
              delay="100ms"
            />
            <FeatureCard
              icon={<Shield className="w-6 h-6" />}
              title="Self-Testing"
              description="Reinforce your learning with AI-generated quizzes based specifically on the paper's content."
              delay="200ms"
            />
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-100 dark:border-zinc-900 py-12 bg-zinc-50/50 dark:bg-black">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <div className="w-6 h-6 bg-gradient-to-br from-primary-blue to-accent-purple rounded flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold">Researched</span>
          </div>
          <p className="text-zinc-500 text-sm">
            © {new Date().getFullYear()} Researched AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description, delay }: { icon: React.ReactNode, title: string, description: string, delay: string }) {
  return (
    <Card hoverEffect className="p-8 space-y-4 animate-slide-up" style={{ animationDelay: delay }}>
      <div className="w-12 h-12 rounded-2xl bg-primary-blue/5 flex items-center justify-center text-primary-blue">
        {icon}
      </div>
      <h3 className="text-xl font-bold">{title}</h3>
      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
        {description}
      </p>
    </Card>
  );
}
