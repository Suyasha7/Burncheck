import { NextResponse } from 'next/server';
import { calculateCostOptimization, WorkloadInput } from '@/lib/cost-engine';
import { saveReport } from '@/lib/reports';

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) return true;
  entry.count += 1;
  return false;
}

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for') ?? 'local';
  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait a minute before saving another report.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : '';

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }

    const input: WorkloadInput = body.input;
    if (!input || typeof input.modelId !== 'string') {
      return NextResponse.json({ error: 'Invalid workload input.' }, { status: 400 });
    }

    const breakdown = calculateCostOptimization(input);
    const report = saveReport({
      input,
      breakdown,
      email,
      company: typeof body.company === 'string' ? body.company.trim() : undefined,
      role: typeof body.role === 'string' ? body.role.trim() : undefined,
      spendBand: typeof body.spendBand === 'string' ? body.spendBand.trim() : undefined,
    });

    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${resendKey}`,
        },
        body: JSON.stringify({
          from: 'Burncheck <reports@burncheck.dev>',
          to: [email],
          subject: `Your Burncheck Report: Save $${breakdown.totalMonthlySavings.toFixed(0)}/mo`,
          text: `You can save $${breakdown.totalMonthlySavings.toFixed(2)}/mo ($${breakdown.annualSavings.toFixed(2)}/yr) on your LLM spend.\n\nRecommended model: ${breakdown.recommendedModel.name}`,
        }),
      }).catch(() => {});
    }

    return NextResponse.json({ id: report.id, url: `/report/${report.id}` }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Failed to save report.' }, { status: 500 });
  }
}
