import { ImageResponse } from 'next/og';
import { getPublicReport } from '@/lib/reports';

export const dynamic = 'force-dynamic';

export const size = {
  width: 1200,
  height: 630,
};
export const contentType = 'image/png';

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = getPublicReport(id);

  const savings = report
    ? `$${report.breakdown.totalMonthlySavings.toLocaleString('en-US', {
        maximumFractionDigits: 0,
      })}/mo`
    : 'LLM Savings';

  const pct = report ? `${report.breakdown.savingsPercentage}% off` : 'Burncheck Report';

  return new ImageResponse(
    (
      <div
        style={{
          background: '#0f172a',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          padding: '64px',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ fontSize: 28, color: '#fbbf24', fontWeight: 700, marginBottom: 16 }}>
          BURNCHECK · POWERED BY METERLINE
        </div>
        <div style={{ fontSize: 84, fontWeight: 800, color: '#34d399', lineHeight: 1.1 }}>
          Save {savings}
        </div>
        <div style={{ fontSize: 36, color: '#cbd5e1', marginTop: 20 }}>
          {pct} on your LLM API spend
        </div>
      </div>
    ),
    { ...size }
  );
}
