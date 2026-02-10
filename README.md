# Researched AI 📚🤖

Master complex research papers in seconds, not hours. Researched AI uses high-performance LLMs to distill academic knowledge into clear, actionable insights and interactive learning materials.

## ✨ Features

- **🚀 Instant Analysis**: Powered by Groq & Llama 3.3 for lightning-fast text processing and extraction.
- **📄 Multi-Format Processing**: Supports PDF uploads (up to 10MB) with high-fidelity text extraction.
- **🗺️ Visual Mind Maps**: Automatically generates conceptual diagrams connecting a paper's core ideas.
- **💡 Deep Takeaways**: Structured summary, methodology, results, and limitations breakdowns.
- **🧠 Knowledge Retention**: Interactive multiple-choice quizzes generated specifically from paper content.
- **🎨 Premium UI/UX**: Modern dark-mode interface with blurred glass effects, smooth animations, and a dot-matrix aesthetic.

## 🛠️ Tech Stack

- **Framework**: [Next.js 16+](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **AI Processing**: [Groq SDK](https://groq.com/) (Llama 3.3 70B)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Text Extraction**: `pdf-parse`
- **Markdown Rendering**: `react-markdown`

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
│   ├── api/analyze   # PDF Extraction & AI Analysis Logic
│   ├── analyze/      # Main Analysis Dashboard
│   ├── about/        # Mission & Features Page
│   └── page.tsx      # Premium Landing Page
├── components/
│   ├── ui/           # Reusable Base Components (Button, Card)
│   ├── FileUpload    # Drag & Drop Logic
│   ├── Quiz          # Interactive testing system
│   └── ...           # Specialized display components
├── lib/
│   └── utils.ts      # Tailwind class merger (cn)
└── types/            # Global TypeScript interfaces
```

---
Built with ❤️ for students and researchers.
