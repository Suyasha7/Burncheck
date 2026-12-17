# Tests — Burncheck

## Test Suite (`src/lib/cost-engine.test.ts`)
Burncheck uses **Vitest** to verify the deterministic cost engine (`calculateCostOptimization`).

### Covered Scenarios (10 Unit Tests)
1. **Zero traffic:** `monthlyRequests = 0` returns `$0` cost and `$0` savings.
2. **Model downgrade:** `gpt-4o` on `balanced` tier recommends a cheaper balanced model.
3. **Frontier tier guard:** `frontier` tier never downgrades to `balanced` or `economy`.
4. **Prompt caching:** `cacheablePrefixRatio > 0` reduces optimized monthly cost.
5. **Batch pricing:** `batchableRatio > 0` applies 24h batch discounts.
6. **Smart routing:** `enableRouting = true` applies 70/30 easy/hard routing savings.
7. **Meterline 20% discount:** Applied to remaining spend.
8. **100% savings cap:** Total savings never exceed `currentMonthlyCost`.
9. **Input clamping:** Negative and `NaN` inputs are safely clamped to `0`.
10. **Unknown model fallback:** Unknown `modelId` falls back gracefully to default model.

## Running Tests
```bash
npm test
npm run type-check
npm run lint
```
