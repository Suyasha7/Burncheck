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
