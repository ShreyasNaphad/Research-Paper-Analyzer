# Researched AI 📚🤖

Master complex research papers in seconds, not hours. Researched AI uses high-performance LLMs to distill academic knowledge into clear, actionable insights and interactive learning materials.

## ✨ Features

A guided **15-minute learning path** for any paper:

1. **Overview** – one-sentence TL;DR, headline numbers, the problem, summary (with an "Explain like I'm 12" toggle) and key insights.
2. **Story mode** – the research retold as a 5-chapter story.
3. **Visual map** – a concept map of the paper's ideas plus a step-by-step "how it works" flow.
4. **Deep dive** – methodology, results, conclusions and limitations.
5. **Flashcards** – flip cards for the key terms, with a "review again" pile.
6. **Quiz** – 8 multiple-choice questions (easy → hard) with explanations and a review of misses.

Plus: downloadable Markdown study notes, progress tracking, and the last paper is kept after a refresh.

**Document support**: text PDFs, scanned/image-only PDFs (OCR with tesseract.js), password-protected PDFs,
PDFs up to 50 MB, Word (.docx) and .txt. Text is extracted in the browser, so only text is sent to the server.

## 🤖 AI models & rate limits

Uses Groq. Models are tried in order and the next one is used when a model is rate limited:
`openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → `openai/gpt-oss-20b` (override with `GROQ_MODELS`).

On the free tier each model allows ~8,000 tokens/minute and 1,000 requests/day, and one paper uses ~6–7k tokens,
so the app handles roughly **3 papers per minute** in total. Extra requests wait in a server-side queue and the
browser retries automatically. Identical papers are cached, so re-uploads are instant. For more traffic, upgrade the
Groq account (Developer tier) — no code changes needed.

Optional env vars: `GROQ_MODELS`, `PAPER_CHAR_BUDGET` (chars of paper text sent, default 18000).

## 🚀 Getting Started

### Prerequisites

- Node.js 18.x or later
- A [Groq API Key](https://console.groq.com/keys)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd Research-Paper
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   Create a `.env.local` file in the root directory:
   ```env
   GROQ_API_KEY=your_groq_api_key_here
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## 📁 Project Structure

```text
├── app/
│   ├── api/analyze   # Condense text → Groq (model fallback, queue, cache)
│   ├── analyze/      # Upload → processing → study view
│   ├── about/
│   └── page.tsx      # Landing page
├── components/
│   ├── study/        # Learning path steps (overview, story, visual map, deep dive, flashcards, quiz)
│   ├── FileUpload.tsx
│   └── ProcessingView.tsx
├── lib/
│   ├── extract.ts    # Browser-side PDF/DOCX/TXT extraction + OCR fallback
│   ├── condense.ts   # Section-aware trimming to fit the token budget
│   ├── normalize.ts  # Makes model output safe for the UI
│   └── notes.ts      # Markdown study notes export
└── types/
```

---
Built with ❤️ for students and researchers.
