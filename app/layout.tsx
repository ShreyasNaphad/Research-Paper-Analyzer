import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { BookOpen } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Researched — Understand any research paper in 15 minutes",
  description:
    "Upload a research paper and learn it through a summary, story, visual concept map, flashcards and a quiz.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-zinc-50 text-zinc-900 antialiased dark:bg-zinc-950 dark:text-zinc-100`}>
        <div className="flex min-h-screen flex-col">
          <nav className="fixed top-0 z-50 w-full border-b border-zinc-200/70 bg-white/75 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-950/75">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
              <Link href="/" className="group flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary-blue to-accent-purple transition-transform group-hover:rotate-6">
                  <BookOpen className="h-5 w-5 text-white" />
                </div>
                <span className="text-xl font-bold tracking-tight">Researched</span>
              </Link>
              <div className="flex items-center gap-6">
                <Link href="/about" className="hidden text-sm font-medium text-zinc-600 transition-colors hover:text-primary-blue sm:block dark:text-zinc-400">
                  How it works
                </Link>
                <Link
                  href="/analyze"
                  className="rounded-full bg-zinc-900 px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 dark:bg-white dark:text-zinc-900"
                >
                  Analyze a paper
                </Link>
              </div>
            </div>
          </nav>

          <main className="flex-1">{children}</main>

          <footer className="border-t border-zinc-200 py-8 dark:border-zinc-800">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-sm text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
              <span>© {new Date().getFullYear()} Researched</span>
              <span>Your file is read in your browser · only the text is sent for analysis</span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
