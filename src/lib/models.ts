export type QualityTier = 'frontier' | 'balanced' | 'economy';

export type ProviderId =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq';

export interface ModelPricing {
  id: string;
  provider: ProviderId;
  providerName: string;
  name: string;
  tier: QualityTier;
  /** USD per 1M input tokens */
  inputPer1M: number;
  /** USD per 1M output tokens */
  outputPer1M: number;
  /** Discount fraction (0-1) on cached input prefix, 0 if unsupported */
  cacheDiscount: number;
  /** Discount fraction (0-1) for 24h batch API, 0 if unsupported */
  batchDiscount: number;
}

export const MODEL_CATALOG: ModelPricing[] = [
  {
    id: 'gpt-4o',
    provider: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-4o',
    tier: 'frontier',
    inputPer1M: 2.5,
    outputPer1M: 10.0,
    cacheDiscount: 0.5,
    batchDiscount: 0.5,
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    providerName: 'OpenAI',
    name: 'GPT-4o mini',
    tier: 'balanced',
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheDiscount: 0.5,
    batchDiscount: 0.5,
  },
  {
    id: 'claude-3-5-sonnet',
    provider: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude 3.5 Sonnet',
    tier: 'frontier',
    inputPer1M: 3.0,
    outputPer1M: 15.0,
    cacheDiscount: 0.9,
    batchDiscount: 0.5,
  },
  {
    id: 'claude-3-5-haiku',
    provider: 'anthropic',
    providerName: 'Anthropic',
    name: 'Claude 3.5 Haiku',
    tier: 'balanced',
    inputPer1M: 0.8,
    outputPer1M: 4.0,
    cacheDiscount: 0.9,
    batchDiscount: 0.5,
  },
  {
    id: 'gemini-2.5-pro',
    provider: 'google',
    providerName: 'Google',
    name: 'Gemini 2.5 Pro',
    tier: 'frontier',
    inputPer1M: 1.25,
    outputPer1M: 10.0,
    cacheDiscount: 0.75,
    batchDiscount: 0.5,
  },
  {
    id: 'gemini-2.5-flash',
    provider: 'google',
    providerName: 'Google',
    name: 'Gemini 2.5 Flash',
    tier: 'balanced',
    inputPer1M: 0.15,
    outputPer1M: 0.6,
    cacheDiscount: 0.75,
    batchDiscount: 0.5,
  },
  {
    id: 'mistral-large-latest',
    provider: 'mistral',
    providerName: 'Mistral',
    name: 'Mistral Large',
    tier: 'frontier',
    inputPer1M: 2.0,
    outputPer1M: 6.0,
    cacheDiscount: 0,
    batchDiscount: 0.5,
  },
  {
    id: 'mistral-small-latest',
    provider: 'mistral',
    providerName: 'Mistral',
    name: 'Mistral Small',
    tier: 'economy',
    inputPer1M: 0.2,
    outputPer1M: 0.6,
    cacheDiscount: 0,
    batchDiscount: 0.5,
  },
  {
    id: 'deepseek-chat',
    provider: 'deepseek',
    providerName: 'DeepSeek',
    name: 'DeepSeek V3',
    tier: 'balanced',
    inputPer1M: 0.27,
    outputPer1M: 1.1,
    cacheDiscount: 0.75,
    batchDiscount: 0,
  },
  {
    id: 'deepseek-reasoner',
    provider: 'deepseek',
    providerName: 'DeepSeek',
    name: 'DeepSeek R1',
    tier: 'frontier',
    inputPer1M: 0.55,
    outputPer1M: 2.19,
    cacheDiscount: 0.75,
    batchDiscount: 0,
  },
  {
    id: 'llama-3.3-70b-versatile',
    provider: 'groq',
    providerName: 'Groq (Open-Weight)',
    name: 'Llama 3.3 70B',
    tier: 'balanced',
    inputPer1M: 0.59,
    outputPer1M: 0.79,
    cacheDiscount: 0,
    batchDiscount: 0,
  },
  {
    id: 'llama-3.1-8b-instant',
    provider: 'groq',
    providerName: 'Groq (Open-Weight)',
    name: 'Llama 3.1 8B',
    tier: 'economy',
    inputPer1M: 0.05,
    outputPer1M: 0.08,
    cacheDiscount: 0,
    batchDiscount: 0,
  },
];

export function getModelById(id: string): ModelPricing | undefined {
  return MODEL_CATALOG.find((m) => m.id === id);
}
