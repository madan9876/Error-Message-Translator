# Error Message Translator

Paste a scary compiler or runtime error to get a **plain-English explanation**, **culprit stack line**, **interactive fix checklist**, and **before/after code snippet**.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **Zod**. Works completely out of the box with its built-in **Smart Local Engine** (covering 30+ real-world error patterns across JavaScript, TypeScript, React/Next.js, Python, Java, C/C++, Rust, SQL, and Git/Shell/Network), plus optional server-side AI enhancement via Google Gemini or any OpenAI-compatible API.

## Features

- **Plain-English translation & analogies** — turns cryptic compiler errors and stack traces into readable prose.
- **Multi-language auto-detection** — JS, TS, React/Next.js, Python, Java/Kotlin, C/C++, Rust, SQL, and Git/Shell/Network.
- **Stack trace noise filter** — automatically highlights the first frame in your own code while hiding noisy `node_modules` / standard library frames (toggleable).
- **Interactive fix checklist** — check off steps as you debug, with one-click copy for terminal commands and code snippets.
- **Before → After code diff** — shows the buggy pattern side by side with the fixed pattern.
- **Quick sample chips** — test realistic errors across 8 stacks in one click.
- **Local browser history** — recent translations are saved privately in `localStorage` with reload, single-delete, and clear-all support.
- **Export as Markdown** — copy any translated explanation directly into a PR, ticket, or notes.
- **Light / Dark theme toggle** — respects system preference and persists across sessions.
- **Optional AI Enhancement (server-side only)** — add `GEMINI_API_KEY` or `OPENAI_API_KEY` in `.env.local` for LLM analysis of arbitrary errors, with automatic fallback to the local engine if the provider is unavailable or times out.
- **Input validation & error handling** — client + server Zod validation for empty, too-short, malformed, or oversized inputs.

## Tech Stack

- [Next.js 15](https://nextjs.org/) (App Router)
- [React 19](https://react.dev/) & [TypeScript 5](https://www.typescriptlang.org/)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Zod](https://zod.dev/) for request and AI-output schema validation
- [Lucide Icons](https://lucide.dev/)

## Project Structure

```text
error-message-translator/
├── .env.example                 # Environment variable placeholders
├── .gitignore                   # Excludes node_modules, .next, .env*, logs, OS files
├── next.config.ts
├── package.json
├── postcss.config.mjs
├── tsconfig.json
├── public/
│   └── screenshots/
│       ├── homepage.png
│       ├── error-input.png
│       ├── translation-result.png
│       ├── suggested-fixes.png
|       └── before-after-fix.png
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── health/route.ts      # Reports server status & AI availability
    │   │   └── translate/route.ts   # Validates input & runs AI or local engine
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── CodeDiff.tsx
    │   ├── ErrorInput.tsx
    │   ├── Header.tsx
    │   ├── HistoryDrawer.tsx
    │   ├── InlineProse.tsx
    │   ├── SampleChips.tsx
    │   ├── StackTraceView.tsx
    │   └── TranslationResult.tsx
    ├── hooks/
    │   └── useHistory.ts
    └── lib/
        ├── ai-provider.ts       # Optional Gemini / OpenAI server-side provider
        ├── local-engine.ts      # Smart local pattern matcher & heuristic fallback
        ├── patterns/            # Language-specific error catalogs
        ├── samples.ts           # One-click demo errors
        ├── stack-parser.ts      # Multi-language stack frame extractor
        ├── types.ts
        └── validation.ts        # Shared Zod schemas & safe URL helpers
```
## Application Screenshots

### 1. Homepage
![Homepage](public/screenshots/homepage.png)

### 2. Error Message Input
![Error Input](public/screenshots/error-input.png)

### 3. Translation Result
![Translation Result](public/screenshots/translation-result.png)

### 4. Suggested Fixes
![Suggested Fixes](public/screenshots/suggested-fixes.png)

### 5. Before → After Code Fix
![Before After Fix](public/screenshots/before-after-fix.png)
## Getting Started

### Prerequisites

- **Node.js 18.18+** (Node 20+ recommended)
- **npm 9+**

### Installation

```bash
git clone https://github.com/madan9876/Error-Message-Translator.git

cd Error-Message-Translator

npm install
```

### Environment Variables (Optional)

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

| Variable | Required | Default | Description |
| --- | --- | --- | --- |
| `GEMINI_API_KEY` | No | — | Optional Google Gemini API key (kept strictly server-side). |
| `GEMINI_MODEL` | No | `gemini-2.0-flash` | Gemini model name to use when `GEMINI_API_KEY` is set. |
| `OPENAI_API_KEY` | No | — | Optional OpenAI-compatible API key (kept strictly server-side). |
| `OPENAI_BASE_URL` | No | `https://api.openai.com/v1` | Base URL for OpenAI-compatible endpoints. |
| `OPENAI_MODEL` | No | `gpt-4o-mini` | Model name to use when `OPENAI_API_KEY` is set. |
| `MAX_ERROR_LENGTH` | No | `12000` | Maximum allowed character length for pasted error messages. |
| `NEXT_PUBLIC_APP_URL` | No | `http://localhost:3000` | Public base URL for app metadata. |

> **Security note:** Never commit `.env` or `.env.local`. Both are excluded by `.gitignore`.

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run typecheck` | Run TypeScript strict type checking (`tsc --noEmit`) |
| `npm run build` | Build the optimized production bundle |
| `npm run start` | Serve the production build locally |

## API Reference

- `GET /api/health` — returns `{ status, aiAvailable, aiProvider, maxErrorLength }`.
- `POST /api/translate` — accepts `{ error, language?, codeSnippet?, preferAi? }` and returns a structured translation object with `plainEnglish`, `stackFrames`, `culpritFrame`, `fixSteps`, `codeExample`, `preventionTips`, and `docLinks`.

## License

MIT
