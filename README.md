# Venn Dive (`venndy`)

A daily real-world intersection trivia game styled after Risograph newspaper print editions. Fit **every** circle in a 5-round daily gauntlet, survive the Round 5 **EXCEPT** exclusion Vault, dodge **Hivemind** traps, and lock a rare answer before the **25-second** clock runs out.

## Features

- **5-Round Real-World Daily Arc:** Progresses from 2-circle warmups through 3-circle crossovers and the Round 5 Vault (`EXCEPT`), backed by a **14-day curated puzzle bank** (70 unique rounds) plus **Practice Mode**.
- **Interactive Countdown & Retries:** 3-second read-in lock (`GET READY: 3`), 25-second countdown clock with final-5s Vermilion pulse and mechanical ticks, and retry-on-invalid flashes so wrong guesses keep you alive until `00:00`.
- **2-Tier Hybrid Judging Engine:** Instant 0ms local dictionary + Levenshtein typo forgiveness (Tier 1), seamlessly backed by `/api/judge` using **Gemini** structured JSON output (Tier 2).
- **Upstash Redis Production Cache & Crowd Rarity:** Shared 30-day verdict caching, `slidingWindow(20, "60 s")` per-IP rate limiting, and Bayesian-blended live crowd rarity (`"Picked by X of Y players"`) with graceful in-memory LRU fallback when Redis env vars are absent.
- **Tactile Risograph UI:** Archival newsprint paper (`#F5F0E6`), charcoal ink borders, Web Audio API synth, daily persistence, streak stats, first-visit How-to-Play guide, mobile safe-area polish, and Vercel Analytics.

## Environment Variables

Copy `.env.example` to `.env` for local development (never commit `.env`):

```env
# Required only for live Tier 2 Gemini judging (falls back cleanly to Offline Judge if empty)
GEMINI_API_KEY=

# Optional model override (defaults to gemini-2.5-flash with gemini-2.5-flash-lite fallback)
GEMINI_MODEL=

# Optional Upstash Redis REST credentials for shared verdict cache, crowd rarity & rate limiting
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=
```

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Available scripts:

- `npm run dev` — Start Vite dev server with built-in `/api/judge` serverless middleware
- `npm run typecheck` — Run strict TypeScript checking across client and API code
- `npm run build` — Type-check and build production bundle into `dist/`

## Deploying to Vercel + Upstash

1. Import this repository into [Vercel](https://vercel.com) (Vite preset auto-detected; `vercel.json` handles `/api/judge` routing and SPA fallback).
2. Add a Redis database via the **Vercel Marketplace / Upstash Redis** integration (or paste `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` manually).
3. Add `GEMINI_API_KEY` (and optional `GEMINI_MODEL=gemini-2.5-flash`) under **Project Settings → Environment Variables**.
4. Deploy — `/api/judge` runs automatically as a serverless function alongside Vercel Web Analytics.
