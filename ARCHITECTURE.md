# Architecture — Burncheck

## System Overview
Burncheck separates **AI-assisted intake** from **deterministic cost calculation** so that financial numbers are always exact and reproducible.

```mermaid
flowchart TD
    U[User] -->|Plain English| API_IN[/api/intake]
    API_IN -->|OpenAI / Gemini| LLM[LLM JSON Extractor]
    LLM -->|Structured WorkloadInput| UI[BurncheckCalculator.tsx]
    U -->|Manual Sliders| UI
    UI -->|Pure Math| CE[cost-engine.ts]
    CE -->|CostBreakdown| UI
    U -->|Email + Submit| API_REP[/api/reports]
    API_REP -->|Save & Strip PII| STORE[reports.ts]
    API_REP -->|Optional Email| RESEND[Resend API]
    STORE -->|Public Data| RPT[/report/id]
    STORE -->|Savings Figure| OG[opengraph-image.tsx]
```

## Key Modules
* `src/lib/models.ts`: Typed catalog of 12 models across 6 providers.
* `src/lib/cost-engine.ts`: Pure deterministic cost optimization engine.
* `src/app/api/intake/route.ts`: The only AI-powered endpoint, with manual fallback.
* `src/app/api/reports/route.ts`: Rate-limited lead capture and report persistence.
* `src/app/report/[id]/page.tsx` & `opengraph-image.tsx`: Public shareable report and dynamic OG card.
