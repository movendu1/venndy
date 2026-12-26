# venndy

**Venn Dive** — a daily intersection trivia browser game built with React, TypeScript, Vite, Tailwind CSS, Framer Motion, Web Audio API, and optional Gemini 2.5 Flash judging.

## Setup

```bash
npm install
cp .env.example .env # Optional: add GEMINI_API_KEY for Tier 2 LLM judging
npm run dev
```

## Scripts

- `npm run dev` — Start Vite dev server with `/api/judge` middleware
- `npm run build` — Type-check and build for production
- `npm run typecheck` — Run TypeScript type checks
