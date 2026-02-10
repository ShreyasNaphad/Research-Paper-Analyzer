import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { BookOpen, Github, Twitter } from "lucide-react";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Researched AI | Master Complex Papers Instantly",
  description: "AI-powered tool to summarize research papers, extract insights, and generate interactive quizzes using Groq & Llama 3.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark:bg-black">
      <body className={inter.className}>
        <div className="flex flex-col min-h-screen">
          {/* Sticky Navigation */}
          <nav className="fixed top-0 w-full z-50 bg-white/70 dark:bg-black/70 backdrop-blur-xl border-b border-zinc-100 dark:border-zinc-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex justify-between h-16 items-center">
                <Link href="/" className="flex items-center space-x-2 group">
                  <div className="w-8 h-8 bg-gradient-to-br from-primary-blue to-accent-purple rounded-lg flex items-center justify-center group-hover:rotate-6 transition-transform">
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xl font-bold tracking-tight">
                    Researched
                  </span>
                </Link>

                <div className="hidden md:flex items-center space-x-8">
                  <Link href="/analyze" className="text-sm font-medium hover:text-primary-blue transition-colors">
                    Analyze Paper
                  </Link>
                  <Link href="/about" className="text-sm font-medium hover:text-primary-blue transition-colors">
                    About
                  </Link>
                </div>

                <div className="flex items-center space-x-4">
                  <Link href="https://github.com" target="_blank" className="p-2 text-zinc-500 hover:text-black dark:hover:text-white transition-colors">
                    <Github className="w-5 h-5" />
                  </Link>
                  <Link href="/analyze" className="hidden sm:block">
                    <button className="bg-black dark:bg-white text-white dark:text-black px-4 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
                      Start Now
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </nav>

          <main className="flex-1">
            {children}
          </main>

          {/* Global Footer */}
          <footer className="bg-white dark:bg-zinc-950 border-t border-zinc-100 dark:border-zinc-900 py-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
                <div className="col-span-2 space-y-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-6 h-6 bg-gradient-to-br from-primary-blue to-accent-purple rounded flex items-center justify-center">
                      <BookOpen className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-lg font-bold">Researched AI</span>
                  </div>
                  <p className="text-zinc-500 dark:text-zinc-400 max-w-sm leading-relaxed text-sm">
                    Making academic knowledge accessible. Our AI analysis engine helps you master research papers in minutes through smart summaries and interactive learning.
                  </p>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-sm uppercase tracking-widest text-zinc-400">Product</h4>
                  <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                    <li><Link href="/analyze" className="hover:text-primary-blue">Analyze</Link></li>
                    <li><button className="hover:text-primary-blue">Examples</button></li>
                    <li><button className="hover:text-primary-blue">Pricing</button></li>
                  </ul>
                </div>
                <div>
                  <h4 className="font-bold mb-4 text-sm uppercase tracking-widest text-zinc-400">Social</h4>
                  <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
                    <li><Link href="https://twitter.com" className="flex items-center hover:text-primary-blue"><Twitter className="w-4 h-4 mr-2" /> Twitter</Link></li>
                    <li><Link href="https://github.com" className="flex items-center hover:text-primary-blue"><Github className="w-4 h-4 mr-2" /> GitHub</Link></li>
                  </ul>
                </div>
              </div>
              <div className="mt-12 pt-8 border-t border-zinc-100 dark:border-zinc-900 flex flex-col sm:flex-row justify-between items-center text-xs text-zinc-400">
                <p>© {new Date().getFullYear()} Researched AI. All rights reserved.</p>
                <div className="flex space-x-6 mt-4 sm:mt-0">
                  <button className="hover:text-zinc-600 dark:hover:text-zinc-200">Privacy Policy</button>
                  <button className="hover:text-zinc-600 dark:hover:text-zinc-200">Terms of Service</button>
                </div>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
