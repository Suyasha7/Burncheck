# Build Log

## Day 1 — Setup, Pricing Research & Data Modeling
* **Completed:**
  * Initialized the `burncheck` Next.js (App Router) + TypeScript + Tailwind CSS + ESLint project.
  * Configured Vitest (`vitest.config.ts`) and added `test` and `type-check` scripts to `package.json`.
  * Set up GitHub Actions CI (`.github/workflows/ci.yml`) to run ESLint, TypeScript type-checking, and Vitest on pushes/PRs to `main`.
  * Documented pricing across 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq) in `PRICING_SOURCES.md`.
  * Defined 3 model quality tiers (`frontier`, `balanced`, `economy`) in `MODEL_TIERS.md`.
* **Next:**
  * Day 2: Build the deterministic cost engine (`src/lib/cost-engine.ts`) and write 8+ Vitest unit tests.

## Day 2 — Deterministic Cost Engine & Tests
* **Completed:**
  * Created `src/lib/models.ts` with strongly typed pricing and quality tiers for 12 models across 6 providers (OpenAI, Anthropic, Google, Mistral, DeepSeek, Groq).
  * Built `src/lib/cost-engine.ts` — pure deterministic math calculating model downgrade, prompt caching, 24h batch pricing, 70/30 easy/hard routing, and Meterline's 20% committed capacity discount sequentially so savings never exceed 100%.
  * Added 10 Vitest unit tests in `src/lib/cost-engine.test.ts` covering edge cases, zero traffic, caching, batching, routing, and clamping.
* **Next:**
  * Day 3: Build the Workload Input UI and Plain-English AI Intake API route.

## Day 3 — Workload Input UI & Plain-English AI Intake
* **Completed:**
  * Built `/api/intake` (`src/app/api/intake/route.ts`) to parse plain-English workload descriptions into structured `WorkloadInput` JSON using OpenAI or Gemini, with a graceful fallback to the manual form when no API key is set or parsing fails.
  * Built `src/components/BurncheckCalculator.tsx` and wired it into `src/app/page.tsx` with all 12 models across 6 providers, sliders for prompt caching & 24h batching, routing toggle, and live deterministic savings breakdown.
  * Verified `npm test` (10/10) and `npm run type-check` pass.
* **Next:**
  * Day 4: Add savings breakdown chart, conditional Meterline messaging, Lead Capture + Shareable `/report/[id]` URLs with dynamic Open Graph image, and deploy to Vercel.

## Day 4 — Results Chart, Lead Capture, Shareable Reports & Open Graph Image
* **Completed:**
  * Added a visual savings contribution bar chart and conditional Meterline messaging (high-impact pitch for $\ge \$1,000$/mo, honest lean check for $< \$50$/mo) to `src/components/BurncheckCalculator.tsx`.
  * Built `src/lib/reports.ts` and `/api/reports` (`src/app/api/reports/route.ts`) with rate limiting, email validation, PII stripping for public views, and optional Resend email delivery.
  * Created public shareable report pages (`/report/[id]`) and dynamic Open Graph images (`src/app/report/[id]/opengraph-image.tsx` via `next/og`).
  * Verified `npm test` (10/10) and `npm run type-check` pass.
* **Next:**
  * Deploy to Vercel, then Day 5: Conduct 3 real customer interviews and write `CUSTOMER_CONVERSATIONS.md`, `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, and `METRICS.md`.

## Day 5 — Customer Conversations & Business Docs
* **Completed:**
  * Created `CUSTOMER_CONVERSATIONS.md` template for 3 real 10–15 minute customer interviews with direct quotes.
  * Wrote `GTM.md`, `UNIT_ECONOMICS.md`, `LANDING_COPY.md`, and `METRICS.md` aligned with Burncheck's funnel and Meterline's 20% committed capacity model.
* **Next:**
  * Fill in the 3 real customer interviews in `CUSTOMER_CONVERSATIONS.md`, then Day 6: Lighthouse audit, demo/screenshots, and final docs (`README.md`, `ARCHITECTURE.md`, `TESTS.md`, `RETRO.md`).

## Day 6 — Final Docs, Checks & Polish
* **Completed:**
  * Wrote `README.md` (with 5 key trade-offs), `ARCHITECTURE.md` (with Mermaid diagram), `TESTS.md`, and `RETRO.md`.
  * Verified `npm test` (10/10), `npm run type-check`, and `npm run lint` all pass.
* **Final Checklist:**
  * Fill in 3 real interviews in `CUSTOMER_CONVERSATIONS.md` and update Question 5 in `RETRO.md`.
  * Deploy to Vercel and run Lighthouse mobile audit (Performance $\ge 85$, Accessibility $\ge 90$, Best Practices $\ge 90$).
  * Record demo video + 3+ screenshots and submit!
