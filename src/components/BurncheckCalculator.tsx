'use client';

import { useMemo, useState } from 'react';
import { MODEL_CATALOG, QualityTier } from '@/lib/models';
import { calculateCostOptimization, WorkloadInput } from '@/lib/cost-engine';

const DEFAULT_INPUT: WorkloadInput = {
  modelId: 'gpt-4o',
  monthlyRequests: 50_000,
  avgInputTokens: 1_200,
  avgOutputTokens: 400,
  requiredTier: 'balanced',
  cacheablePrefixRatio: 0.4,
  batchableRatio: 0.2,
  enableRouting: true,
};

function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);
}

export default function BurncheckCalculator() {
  const [input, setInput] = useState<WorkloadInput>(DEFAULT_INPUT);
  const [plainEnglish, setPlainEnglish] = useState('');
  const [isParsing, setIsParsing] = useState(false);
  const [intakeNotice, setIntakeNotice] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [savedUrl, setSavedUrl] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const result = useMemo(() => calculateCostOptimization(input), [input]);

  async function handleSaveReport(e: React.FormEvent) {
    e.preventDefault();
    setIsSaving(true);
    setSaveError(null);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company, role, spendBand, input }),
      });
      const json = await res.json();
      if (!res.ok) {
        setSaveError(json.error ?? 'Could not save report.');
      } else {
        setSavedUrl(json.url);
      }
    } catch {
      setSaveError('Network error while saving report.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleAiIntake(e: React.FormEvent) {
    e.preventDefault();
    if (!plainEnglish.trim()) return;

    setIsParsing(true);
    setIntakeNotice(null);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: plainEnglish }),
      });
      const json = await res.json();

      if (json.fallback || !json.data) {
        setIntakeNotice(
          json.message ?? 'AI intake unavailable — please adjust the manual form below.'
        );
      } else {
        const d = json.data;
        setInput((prev) => ({
          modelId: typeof d.modelId === 'string' ? d.modelId : prev.modelId,
          monthlyRequests:
            typeof d.monthlyRequests === 'number' ? d.monthlyRequests : prev.monthlyRequests,
          avgInputTokens:
            typeof d.avgInputTokens === 'number' ? d.avgInputTokens : prev.avgInputTokens,
          avgOutputTokens:
            typeof d.avgOutputTokens === 'number' ? d.avgOutputTokens : prev.avgOutputTokens,
          requiredTier:
            d.requiredTier === 'frontier' ||
            d.requiredTier === 'balanced' ||
            d.requiredTier === 'economy'
              ? d.requiredTier
              : prev.requiredTier,
          cacheablePrefixRatio:
            typeof d.cacheablePrefixRatio === 'number'
              ? d.cacheablePrefixRatio
              : prev.cacheablePrefixRatio,
          batchableRatio:
            typeof d.batchableRatio === 'number' ? d.batchableRatio : prev.batchableRatio,
          enableRouting:
            typeof d.enableRouting === 'boolean' ? d.enableRouting : prev.enableRouting,
        }));
        setIntakeNotice('Workload parsed! Review the numbers and savings below.');
      }
    } catch {
      setIntakeNotice('Could not reach AI intake — please use the manual form below.');
    } finally {
      setIsParsing(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="mb-10 text-center">
        <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
          Powered by Meterline
        </span>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
          Burncheck
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-slate-600">
          Find out how much you are overpaying on LLM APIs in 30 seconds. Describe your workload in
          plain English or enter your numbers below.
        </p>
      </header>

      {/* Plain-English AI Intake */}
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <form onSubmit={handleAiIntake} className="space-y-3">
          <label
            htmlFor="plain-english-intake"
            className="block text-sm font-semibold text-slate-800"
          >
            Describe your AI workload in plain English (optional)
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="plain-english-intake"
              type="text"
              value={plainEnglish}
              onChange={(e) => setPlainEnglish(e.target.value)}
              placeholder='e.g. "We run a support bot on GPT-4o with 40k chats/month and a nightly job tagging 200k tickets"'
              className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-900"
            />
            <button
              type="submit"
              disabled={isParsing || !plainEnglish.trim()}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isParsing ? 'Parsing...' : 'Auto-Fill with AI'}
            </button>
          </div>
          {intakeNotice && (
            <p className="text-sm font-medium text-amber-700" role="status">
              {intakeNotice}
            </p>
          )}
        </form>
      </section>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Manual Workload Form */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="mb-5 text-lg font-bold text-slate-900">Workload Parameters</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="model-select" className="block text-sm font-medium text-slate-700">
                Current Model (6+ Providers)
              </label>
              <select
                id="model-select"
                value={input.modelId}
                onChange={(e) => setInput({ ...input, modelId: e.target.value })}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-900 focus:outline-none"
              >
                {MODEL_CATALOG.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.providerName} — {m.name} (${m.inputPer1M}/1M in, ${m.outputPer1M}/1M out)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="monthly-requests" className="block text-sm font-medium text-slate-700">
                Monthly Requests
              </label>
              <input
                id="monthly-requests"
                type="number"
                min={0}
                value={input.monthlyRequests}
                onChange={(e) =>
                  setInput({ ...input, monthlyRequests: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="required-tier" className="block text-sm font-medium text-slate-700">
                Minimum Quality Tier
              </label>
              <select
                id="required-tier"
                value={input.requiredTier}
                onChange={(e) =>
                  setInput({ ...input, requiredTier: e.target.value as QualityTier })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
              >
                <option value="frontier">Frontier (Complex reasoning)</option>
                <option value="balanced">Balanced (Support, RAG, JSON)</option>
                <option value="economy">Economy (Tagging, classification)</option>
              </select>
            </div>

            <div>
              <label htmlFor="avg-input-tokens" className="block text-sm font-medium text-slate-700">
                Avg Input Tokens / Request
              </label>
              <input
                id="avg-input-tokens"
                type="number"
                min={0}
                value={input.avgInputTokens}
                onChange={(e) =>
                  setInput({ ...input, avgInputTokens: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="avg-output-tokens"
                className="block text-sm font-medium text-slate-700"
              >
                Avg Output Tokens / Request
              </label>
              <input
                id="avg-output-tokens"
                type="number"
                min={0}
                value={input.avgOutputTokens}
                onChange={(e) =>
                  setInput({ ...input, avgOutputTokens: Number(e.target.value) || 0 })
                }
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div>
              <label htmlFor="cache-ratio" className="block text-sm font-medium text-slate-700">
                Repeated Prefix (Prompt Cache): {Math.round(input.cacheablePrefixRatio * 100)}%
              </label>
              <input
                id="cache-ratio"
                type="range"
                min={0}
                max={100}
                value={Math.round(input.cacheablePrefixRatio * 100)}
                onChange={(e) =>
                  setInput({ ...input, cacheablePrefixRatio: Number(e.target.value) / 100 })
                }
                className="mt-2 w-full accent-slate-900"
              />
            </div>

            <div>
              <label htmlFor="batch-ratio" className="block text-sm font-medium text-slate-700">
                24h Batch-Tolerant Traffic: {Math.round(input.batchableRatio * 100)}%
              </label>
              <input
                id="batch-ratio"
                type="range"
                min={0}
                max={100}
                value={Math.round(input.batchableRatio * 100)}
                onChange={(e) =>
                  setInput({ ...input, batchableRatio: Number(e.target.value) / 100 })
                }
                className="mt-2 w-full accent-slate-900"
              />
            </div>

            <div className="flex items-center gap-3 sm:col-span-2">
              <input
                id="enable-routing"
                type="checkbox"
                checked={input.enableRouting}
                onChange={(e) => setInput({ ...input, enableRouting: e.target.checked })}
                className="h-4 w-4 rounded border-slate-300 accent-slate-900"
              />
              <label htmlFor="enable-routing" className="text-sm font-medium text-slate-700">
                Enable smart routing (assumes {result.routingAssumedSplit} split)
              </label>
            </div>
          </div>
        </section>

        {/* Instant Deterministic Results */}
        <section className="rounded-2xl border border-slate-200 bg-slate-900 p-6 text-white shadow-sm lg:col-span-5">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
            Estimated Monthly Savings
          </h2>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="text-4xl font-extrabold text-emerald-400">
              {formatUSD(result.totalMonthlySavings)}
            </span>
            <span className="text-sm font-medium text-emerald-300">
              ({result.savingsPercentage}% off)
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-300">
            {formatUSD(result.annualSavings)} saved per year · Recommended:{' '}
            <strong className="text-white">{result.recommendedModel.name}</strong>
          </p>

          <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Current Monthly Spend</span>
              <span className="font-semibold">{formatUSD(result.currentMonthlyCost)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Model Downgrade</span>
              <span className="text-emerald-400">-{formatUSD(result.modelDowngradeSavings)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Prompt Caching</span>
              <span className="text-emerald-400">-{formatUSD(result.promptCachingSavings)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">24h Batch Pricing</span>
              <span className="text-emerald-400">-{formatUSD(result.batchPricingSavings)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Smart Routing</span>
              <span className="text-emerald-400">-{formatUSD(result.routingSavings)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Meterline (20% Committed)</span>
              <span className="text-emerald-400">
                -{formatUSD(result.meterlineDiscountSavings)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-800 pt-3 text-base font-bold">
              <span>Optimized Monthly Spend</span>
              <span className="text-emerald-400">{formatUSD(result.optimizedMonthlyCost)}</span>
            </div>
          </div>

          {/* Savings Breakdown Bar Chart */}
          {result.totalMonthlySavings > 0 && (
            <div className="mt-6 space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Savings Contribution
              </p>
              {[
                { label: 'Model Downgrade', value: result.modelDowngradeSavings, color: 'bg-emerald-400' },
                { label: 'Prompt Caching', value: result.promptCachingSavings, color: 'bg-teal-400' },
                { label: 'Batch Pricing', value: result.batchPricingSavings, color: 'bg-cyan-400' },
                { label: 'Smart Routing', value: result.routingSavings, color: 'bg-sky-400' },
                { label: 'Meterline 20%', value: result.meterlineDiscountSavings, color: 'bg-amber-400' },
              ]
                .filter((item) => item.value > 0)
                .map((item) => {
                  const pct = Math.max(
                    4,
                    Math.round((item.value / result.totalMonthlySavings) * 100)
                  );
                  return (
                    <div key={item.label} className="space-y-1 text-xs">
                      <div className="flex justify-between text-slate-300">
                        <span>{item.label}</span>
                        <span>{Math.round((item.value / result.totalMonthlySavings) * 100)}%</span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                        <div className={`h-full ${item.color}`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* Conditional Meterline Messaging */}
          <div className="mt-6 rounded-xl bg-slate-800/80 p-4 text-xs text-slate-200">
            {result.totalMonthlySavings >= 1000 ? (
              <p>
                <strong className="text-amber-300">High-Impact Savings:</strong> At{' '}
                {formatUSD(result.totalMonthlySavings)}/mo, Meterline Committed Capacity can lock
                in your 20% discount immediately with zero code changes.
              </p>
            ) : result.totalMonthlySavings < 50 ? (
              <p>
                <strong className="text-slate-300">Honest Check:</strong> Your current spend is
                already lean (saving under $50/mo). Focus on prompt caching or smaller models as
                your volume grows.
              </p>
            ) : (
              <p>
                <strong className="text-emerald-300">Solid Optimization:</strong> Save this report
                to share with your team and track your LLM unit economics.
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Lead Capture & Shareable Report */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-bold text-slate-900">Save & Share Your Report</h2>
        <p className="mt-1 text-sm text-slate-600">
          Get a public, shareable link (your email and company name are never shown publicly).
        </p>

        {savedUrl ? (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">
            Report saved! Share it here:{' '}
            <a href={savedUrl} className="font-semibold underline">
              {savedUrl}
            </a>
          </div>
        ) : (
          <form onSubmit={handleSaveReport} className="mt-4 grid gap-4 sm:grid-cols-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Work email *"
              aria-label="Work email"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Company (optional)"
              aria-label="Company"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Role (optional)"
              aria-label="Role"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
            />
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : 'Get Shareable Link'}
            </button>
          </form>
        )}
        {saveError && (
          <p className="mt-2 text-sm font-medium text-red-600" role="alert">
            {saveError}
          </p>
        )}
      </section>
    </div>
  );
}
