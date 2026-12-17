# Burncheck — LLM Cost Optimizer

**Burncheck** is a free, zero-login web app (powered by **Meterline**) that helps developers and founders calculate how much they are overpaying on LLM APIs in 30 seconds.

## Features
* **Plain-English AI Intake (`/api/intake`):** Describe your workload in plain English; an LLM parses it into structured parameters with a graceful fallback to the manual form.
* **Deterministic Cost Engine (`src/lib/cost-engine.ts`):** Pure math (no AI) across 12 models and 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) calculating model downgrades, prompt caching, 24h batching, 70/30 smart routing, and Meterline's 20% committed capacity discount.
* **Visual Results & Conditional Messaging:** Instant savings breakdown chart and honest recommendations (prominent Meterline pitch for $\ge \$1{,}000$/mo savings; lean check for $< \$50$/mo).
* **Lead Capture & Shareable Reports (`/report/[id]`):** Save reports with PII stripped and a dynamic Open Graph image (`opengraph-image.tsx`).

## Quick Start
```bash
npm install
npm run dev
```

## 5 Key Trade-Offs
1. **Deterministic Math vs. AI Recommendations:** Kept all cost calculations 100% deterministic in TypeScript so results are reproducible, testable, and never hallucinated.
2. **In-Memory/Serverless Report Store vs. Heavy ORM:** Used a lightweight store (`src/lib/reports.ts`) with PII stripping to keep setup fast; trivial to swap for Supabase/Postgres in production.
3. **Pure CSS Bar Chart vs. Charting Library:** Built the savings contribution chart with Tailwind CSS to avoid bundle bloat and keep Lighthouse Performance $\ge 85$.
4. **Sequential Savings Application vs. Additive Percentages:** Applied each optimization lever sequentially to the remaining spend so total savings never exceed 100%.
5. **Graceful AI Fallback vs. Hard Failure:** `/api/intake` falls back cleanly to the manual form if no API key is configured or if the LLM call fails.
