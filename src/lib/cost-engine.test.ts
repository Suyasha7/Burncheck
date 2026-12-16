import { describe, it, expect } from 'vitest';
import { calculateCostOptimization, WorkloadInput } from './cost-engine';

const baseInput: WorkloadInput = {
  modelId: 'gpt-4o',
  monthlyRequests: 100_000,
  avgInputTokens: 1_000,
  avgOutputTokens: 500,
  requiredTier: 'balanced',
  cacheablePrefixRatio: 0,
  batchableRatio: 0,
  enableRouting: false,
};

describe('calculateCostOptimization', () => {
  it('returns zero costs and savings when monthlyRequests is 0', () => {
    const result = calculateCostOptimization({ ...baseInput, monthlyRequests: 0 });
    expect(result.currentMonthlyCost).toBe(0);
    expect(result.totalMonthlySavings).toBe(0);
    expect(result.optimizedMonthlyCost).toBe(0);
    expect(result.savingsPercentage).toBe(0);
  });

  it('downgrades gpt-4o to a cheaper balanced model when requiredTier is balanced', () => {
    const result = calculateCostOptimization(baseInput);
    expect(result.currentMonthlyCost).toBe(750); // 100M in * $2.50 + 50M out * $10.00
    expect(result.recommendedModel.id).not.toBe('gpt-4o');
    expect(result.modelDowngradeSavings).toBeGreaterThan(0);
  });

  it('never downgrades below frontier when requiredTier is frontier', () => {
    const result = calculateCostOptimization({
      ...baseInput,
      requiredTier: 'frontier',
    });
    expect(result.recommendedModel.tier).toBe('frontier');
  });

  it('applies prompt caching savings when cacheablePrefixRatio > 0', () => {
    const withoutCache = calculateCostOptimization({ ...baseInput, cacheablePrefixRatio: 0 });
    const withCache = calculateCostOptimization({ ...baseInput, cacheablePrefixRatio: 0.6 });
    expect(withCache.promptCachingSavings).toBeGreaterThan(0);
    expect(withCache.optimizedMonthlyCost).toBeLessThan(withoutCache.optimizedMonthlyCost);
  });

  it('applies batch pricing savings when batchableRatio > 0', () => {
    const withoutBatch = calculateCostOptimization({ ...baseInput, batchableRatio: 0 });
    const withBatch = calculateCostOptimization({ ...baseInput, batchableRatio: 0.5 });
    expect(withBatch.batchPricingSavings).toBeGreaterThan(0);
    expect(withBatch.optimizedMonthlyCost).toBeLessThan(withoutBatch.optimizedMonthlyCost);
  });

  it('applies routing savings when enableRouting is true for non-economy tiers', () => {
    const withoutRouting = calculateCostOptimization({ ...baseInput, enableRouting: false });
    const withRouting = calculateCostOptimization({ ...baseInput, enableRouting: true });
    expect(withRouting.routingSavings).toBeGreaterThan(0);
    expect(withRouting.routingAssumedSplit).toBe('70% easy / 30% hard');
    expect(withRouting.optimizedMonthlyCost).toBeLessThan(withoutRouting.optimizedMonthlyCost);
  });

  it('applies Meterline 20% committed capacity discount on remaining spend', () => {
    const result = calculateCostOptimization({
      ...baseInput,
      modelId: 'llama-3.1-8b-instant',
      requiredTier: 'economy',
    });
    expect(result.meterlineDiscountSavings).toBeGreaterThan(0);
    expect(result.savingsPercentage).toBeCloseTo(20, 0);
  });

  it('never produces total savings exceeding 100% of currentMonthlyCost', () => {
    const result = calculateCostOptimization({
      ...baseInput,
      requiredTier: 'economy',
      cacheablePrefixRatio: 1,
      batchableRatio: 1,
      enableRouting: true,
    });
    expect(result.totalMonthlySavings).toBeLessThanOrEqual(result.currentMonthlyCost);
    expect(result.optimizedMonthlyCost).toBeGreaterThanOrEqual(0);
    expect(result.savingsPercentage).toBeLessThanOrEqual(100);
  });

  it('clamps negative and NaN inputs safely to 0', () => {
    const result = calculateCostOptimization({
      ...baseInput,
      monthlyRequests: -500,
      cacheablePrefixRatio: Number.NaN,
      batchableRatio: 2.5,
    });
    expect(result.currentMonthlyCost).toBe(0);
    expect(result.totalMonthlySavings).toBe(0);
  });

  it('falls back to default model if modelId is unknown', () => {
    const result = calculateCostOptimization({
      ...baseInput,
      modelId: 'non-existent-model',
    });
    expect(result.currentMonthlyCost).toBeGreaterThan(0);
    expect(result.recommendedModel).toBeDefined();
  });
});
