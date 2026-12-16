import { MODEL_CATALOG, ModelPricing, QualityTier, getModelById } from './models';

export interface WorkloadInput {
  modelId: string;
  monthlyRequests: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  requiredTier: QualityTier;
  /** Fraction (0 to 1) of input tokens that are a repeated prefix */
  cacheablePrefixRatio: number;
  /** Fraction (0 to 1) of requests that can tolerate 24h batch turnaround */
  batchableRatio: number;
  /** Whether the workload can route easy requests to a smaller model */
  enableRouting: boolean;
}

export interface CostBreakdown {
  currentMonthlyCost: number;
  recommendedModel: ModelPricing;
  modelDowngradeSavings: number;
  promptCachingSavings: number;
  batchPricingSavings: number;
  routingSavings: number;
  meterlineDiscountSavings: number;
  totalMonthlySavings: number;
  optimizedMonthlyCost: number;
  annualSavings: number;
  savingsPercentage: number;
  routingAssumedSplit: string;
}

const TIER_RANK: Record<QualityTier, number> = {
  economy: 1,
  balanced: 2,
  frontier: 3,
};

const METERLINE_DISCOUNT = 0.2;
const ROUTING_EASY_SHARE = 0.7;

function clampRatio(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function roundCurrency(value: number): number {
  return Math.round(value * 100) / 100;
}

function calculateRawCost(
  model: ModelPricing,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const totalInputMillions = (monthlyRequests * avgInputTokens) / 1_000_000;
  const totalOutputMillions = (monthlyRequests * avgOutputTokens) / 1_000_000;
  return totalInputMillions * model.inputPer1M + totalOutputMillions * model.outputPer1M;
}

function findCheapestEligibleModel(
  requiredTier: QualityTier,
  monthlyRequests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): ModelPricing {
  const minRank = TIER_RANK[requiredTier];
  const eligible = MODEL_CATALOG.filter((m) => TIER_RANK[m.tier] >= minRank);

  return eligible.reduce((cheapest, candidate) => {
    const cheapestCost = calculateRawCost(cheapest, monthlyRequests, avgInputTokens, avgOutputTokens);
    const candidateCost = calculateRawCost(candidate, monthlyRequests, avgInputTokens, avgOutputTokens);
    return candidateCost < cheapestCost ? candidate : cheapest;
  }, eligible[0]);
}

export function calculateCostOptimization(input: WorkloadInput): CostBreakdown {
  const currentModel = getModelById(input.modelId) ?? MODEL_CATALOG[0];
  const requests = Math.max(0, Number.isFinite(input.monthlyRequests) ? input.monthlyRequests : 0);
  const inputTokens = Math.max(0, Number.isFinite(input.avgInputTokens) ? input.avgInputTokens : 0);
  const outputTokens = Math.max(0, Number.isFinite(input.avgOutputTokens) ? input.avgOutputTokens : 0);
  const cacheRatio = clampRatio(input.cacheablePrefixRatio);
  const batchRatio = clampRatio(input.batchableRatio);

  const currentCost = calculateRawCost(currentModel, requests, inputTokens, outputTokens);

  if (currentCost === 0) {
    return {
      currentMonthlyCost: 0,
      recommendedModel: currentModel,
      modelDowngradeSavings: 0,
      promptCachingSavings: 0,
      batchPricingSavings: 0,
      routingSavings: 0,
      meterlineDiscountSavings: 0,
      totalMonthlySavings: 0,
      optimizedMonthlyCost: 0,
      annualSavings: 0,
      savingsPercentage: 0,
      routingAssumedSplit: '70% easy / 30% hard',
    };
  }

  // 1. Model downgrade (cheapest model meeting requiredTier, never more expensive than current)
  const cheapestEligible = findCheapestEligibleModel(
    input.requiredTier,
    requests,
    inputTokens,
    outputTokens
  );
  const cheapestEligibleCost = calculateRawCost(
    cheapestEligible,
    requests,
    inputTokens,
    outputTokens
  );
  const recommendedModel = cheapestEligibleCost < currentCost ? cheapestEligible : currentModel;
  let runningCost = Math.min(currentCost, cheapestEligibleCost);
  const modelDowngradeSavings = currentCost - runningCost;

  // 2. Prompt caching savings (applied to input token portion of runningCost)
  const inputShare =
    runningCost > 0
      ? ((requests * inputTokens) / 1_000_000 * recommendedModel.inputPer1M) / runningCost
      : 0;
  const promptCachingSavings =
    runningCost * inputShare * cacheRatio * recommendedModel.cacheDiscount;
  runningCost -= promptCachingSavings;

  // 3. Batch pricing savings (applied to remaining runningCost)
  const batchPricingSavings = runningCost * batchRatio * recommendedModel.batchDiscount;
  runningCost -= batchPricingSavings;

  // 4. Routing savings (70% easy requests routed to economy model if enabled & cheaper)
  let routingSavings = 0;
  if (input.enableRouting && recommendedModel.tier !== 'economy') {
    const economyModel = findCheapestEligibleModel('economy', requests, inputTokens, outputTokens);
    const economyCost = calculateRawCost(economyModel, requests, inputTokens, outputTokens);
    const recFullCost = calculateRawCost(recommendedModel, requests, inputTokens, outputTokens);
    if (recFullCost > 0 && economyCost < recFullCost) {
      const relativeReduction = (recFullCost - economyCost) / recFullCost;
      routingSavings = runningCost * ROUTING_EASY_SHARE * relativeReduction;
      runningCost -= routingSavings;
    }
  }

  // 5. Meterline committed capacity (flat 20% off remaining list price)
  const meterlineDiscountSavings = runningCost * METERLINE_DISCOUNT;
  runningCost -= meterlineDiscountSavings;

  const totalMonthlySavings = currentCost - runningCost;
  const savingsPercentage = (totalMonthlySavings / currentCost) * 100;

  return {
    currentMonthlyCost: roundCurrency(currentCost),
    recommendedModel,
    modelDowngradeSavings: roundCurrency(modelDowngradeSavings),
    promptCachingSavings: roundCurrency(promptCachingSavings),
    batchPricingSavings: roundCurrency(batchPricingSavings),
    routingSavings: roundCurrency(routingSavings),
    meterlineDiscountSavings: roundCurrency(meterlineDiscountSavings),
    totalMonthlySavings: roundCurrency(totalMonthlySavings),
    optimizedMonthlyCost: roundCurrency(runningCost),
    annualSavings: roundCurrency(totalMonthlySavings * 12),
    savingsPercentage: Math.round(savingsPercentage * 10) / 10,
    routingAssumedSplit: '70% easy / 30% hard',
  };
}
