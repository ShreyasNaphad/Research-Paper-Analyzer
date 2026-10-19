import Link from "next/link";
import { ArrowRight, Sparkles, UploadCloud, Route, GraduationCap } from "lucide-react";
import { STEPS } from "@/components/study/steps";

export default function LandingPage() {
  return (
    <div className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative px-4 pb-20 pt-36 md:pb-28 md:pt-44">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute left-[-10%] top-[-10%] h-[45%] w-[45%] rounded-full bg-primary-blue/15 blur-[120px]" />
          <div className="absolute bottom-0 right-[-10%] h-[45%] w-[45%] rounded-full bg-accent-purple/15 blur-[120px]" />
        </div>

        <div className="mx-auto max-w-4xl animate-fade-in space-y-8 text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-1.5 text-sm font-medium text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
            <Sparkles className="h-4 w-4 text-accent-purple" /> A 20-page paper, understood in 15 minutes
          </div>
          <h1 className="text-5xl font-bold leading-[1.05] tracking-tight md:text-7xl">
            Stop skimming papers.
            <br />
            <span className="bg-gradient-to-r from-primary-blue to-accent-purple bg-clip-text text-transparent">Actually understand them.</span>
          </h1>
          <p className="mx-auto max-w-2xl text-xl leading-relaxed text-zinc-600 dark:text-zinc-400">
            Upload any research paper and learn it six ways: a quick overview, the paper told as a story, a visual concept map,
            a deep dive, flashcards and a quiz.
          </p>
          <div className="flex flex-col items-center justify-center gap-3 pt-2 sm:flex-row">
            <Link
              href="/analyze"
              className="group flex items-center gap-2 rounded-full bg-gradient-to-r from-primary-blue to-accent-purple px-8 py-4 text-lg font-semibold text-white shadow-xl shadow-primary-blue/25 transition hover:shadow-2xl"
            >
              Upload a paper <ArrowRight className="h-5 w-5 transition group-hover:translate-x-1" />
            </Link>
            <span className="text-sm text-zinc-500">Free · PDF, DOCX or scanned PDFs</span>
          </div>
        </div>
      </section>

      {/* Learning path */}
      <section className="mx-auto max-w-6xl px-4 pb-24">
        <h2 className="mb-2 text-center text-3xl font-bold tracking-tight">Your 15-minute learning path</h2>
        <p className="mb-10 text-center text-zinc-500">Each step builds on the last. Go in order, or jump to what you need.</p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s, i) => (
            <div
              key={s.id}
              className="animate-slide-up rounded-3xl border border-zinc-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
              style={{ animationDelay: `${i * 70}ms`, animationFillMode: "backwards" }}
            >
              <div className="mb-4 flex items-center justify-between">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-blue/10 to-accent-purple/10 text-primary-blue">
                  <s.icon className="h-5 w-5" />
                </span>
                <span className="text-xs font-semibold text-zinc-400">
                  Step {i + 1} · {s.minutes} min
                </span>
              </div>
              <h3 className="text-lg font-bold">{s.label}</h3>
              <p className="text-zinc-500">{s.blurb}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-zinc-200 bg-white px-4 py-20 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-3">
          {[
            { icon: UploadCloud, title: "1. Drop in a paper", text: "PDFs, Word files, even scanned PDFs. Text is read right in your browser." },
            { icon: Route, title: "2. Get a study path", text: "AI turns it into six short, focused steps tailored to that paper." },
            { icon: GraduationCap, title: "3. Prove you know it", text: "Flashcards and an 8-question quiz show what stuck and what to revisit." },
          ].map((x) => (
            <div key={x.title} className="text-center">
              <x.icon className="mx-auto mb-4 h-8 w-8 text-accent-purple" />
              <h3 className="mb-2 text-lg font-bold">{x.title}</h3>
              <p className="text-zinc-500">{x.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-14 text-center">
          <Link href="/analyze" className="inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 font-semibold text-white dark:bg-white dark:text-zinc-900">
            Try it now <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
