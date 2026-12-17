import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getPublicReport } from '@/lib/reports';

export const dynamic = 'force-dynamic';

function formatUSD(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 2,
  }).format(amount);
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = getPublicReport(id);

  if (!report) {
    notFound();
  }

  const { breakdown } = report;

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">
            Burncheck Public Report
          </span>
          <Link href="/" className="text-sm font-medium text-slate-600 hover:text-slate-900">
            Run your own check →
          </Link>
        </div>

        <h1 className="mt-6 text-3xl font-extrabold text-slate-900 sm:text-4xl">
          Save {formatUSD(breakdown.totalMonthlySavings)}/mo ({breakdown.savingsPercentage}% off)
        </h1>
        <p className="mt-2 text-slate-600">
          {formatUSD(breakdown.annualSavings)} estimated annual savings · Recommended model:{' '}
          <strong className="text-slate-900">{breakdown.recommendedModel.name}</strong>
        </p>

        <div className="mt-8 space-y-3 rounded-xl bg-slate-900 p-6 text-sm text-white">
          <div className="flex justify-between">
            <span className="text-slate-400">Current Monthly Spend</span>
            <span className="font-semibold">{formatUSD(breakdown.currentMonthlyCost)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Model Downgrade</span>
            <span className="text-emerald-400">-{formatUSD(breakdown.modelDowngradeSavings)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Prompt Caching</span>
            <span className="text-emerald-400">-{formatUSD(breakdown.promptCachingSavings)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">24h Batch Pricing</span>
            <span className="text-emerald-400">-{formatUSD(breakdown.batchPricingSavings)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Smart Routing ({breakdown.routingAssumedSplit})</span>
            <span className="text-emerald-400">-{formatUSD(breakdown.routingSavings)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Meterline (20% Committed)</span>
            <span className="text-emerald-400">
              -{formatUSD(breakdown.meterlineDiscountSavings)}
            </span>
          </div>
          <div className="flex justify-between border-t border-slate-800 pt-3 text-base font-bold">
            <span>Optimized Monthly Spend</span>
            <span className="text-emerald-400">{formatUSD(breakdown.optimizedMonthlyCost)}</span>
          </div>
        </div>
      </div>
    </main>
  );
}
