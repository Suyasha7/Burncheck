# Retrospective — Burncheck

## 1. What went well?
Building the deterministic cost engine (`src/lib/cost-engine.ts`) first with 10 Vitest unit tests gave us complete confidence in the math before touching any UI. Keeping the UI lightweight with Tailwind CSS (instead of heavy charting libraries) also kept the app fast and accessible.

## 2. What was harder than expected?
Ensuring that multiple optimization levers (model downgrade, prompt caching, 24h batching, smart routing, and Meterline's 20% discount) stack realistically without ever exceeding 100% of the current spend required careful sequential application.

## 3. What would you do differently with more time?
I would wire `src/lib/reports.ts` to a managed Postgres database (Supabase/Neon) for durable cross-region persistence, add side-by-side comparison of two workloads, and add end-to-end Playwright tests for `/api/intake` and `/report/[id]`.

## 4. How did you use AI tools?
I used Antigravity IDE (powered by Gemini) to scaffold the Next.js + TypeScript + Vitest project, draft the deterministic cost engine and unit tests, build the Tailwind UI components, and structure the documentation. Every calculation, test, and TypeScript check was verified locally.

## 5. What did you learn from customer conversations?
*(Summarize your key takeaway after completing your 3 interviews in `CUSTOMER_CONVERSATIONS.md`.)*
