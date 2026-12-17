import { NextResponse } from 'next/server';
import { MODEL_CATALOG } from '@/lib/models';

const SYSTEM_PROMPT = `You are a structured data extractor for an LLM cost calculator.
Extract the user's workload description into a JSON object with these exact fields:
- modelId: one of [${MODEL_CATALOG.map((m) => m.id).join(', ')}] (default "gpt-4o" if unclear)
- monthlyRequests: integer >= 0 (e.g. 40000)
- avgInputTokens: integer >= 0 (default 1000 if unclear)
- avgOutputTokens: integer >= 0 (default 500 if unclear)
- requiredTier: "frontier" | "balanced" | "economy" (default "balanced")
- cacheablePrefixRatio: number between 0 and 1 (default 0.3 if repeated system prompt/context mentioned, else 0)
- batchableRatio: number between 0 and 1 (default 0.5 if nightly/async/batch job mentioned, else 0)
- enableRouting: boolean (true if mixed simple/complex tasks, else false)

Return ONLY valid JSON with no markdown fences.`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const description = typeof body?.description === 'string' ? body.description.trim() : '';

    if (!description) {
      return NextResponse.json(
        { error: 'Please enter a workload description.', fallback: true },
        { status: 400 }
      );
    }

    const openAiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (!openAiKey && !geminiKey) {
      return NextResponse.json(
        {
          fallback: true,
          message: 'AI intake is not configured (no API key). Please fill out the manual form below.',
        },
        { status: 200 }
      );
    }

    let rawJson = '';

    if (openAiKey) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user', content: description },
          ],
          temperature: 0,
        }),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('Gemini intake error:', res.status, errText);
        return NextResponse.json(
          {
            fallback: true,
            message: `AI intake failed (${res.status}). Please use the manual form below.`,
          },
          { status: 200 }
        );
      }

      const data = await res.json();
      rawJson = data?.choices?.[0]?.message?.content ?? '';
    } else if (geminiKey) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${SYSTEM_PROMPT}\n\nUser: ${description}` }] }],
            generationConfig: { responseMimeType: 'application/json', temperature: 0 },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => '');
        console.error('Gemini intake error:', res.status, errText);
        return NextResponse.json(
          {
            fallback: true,
            message: `AI intake failed (${res.status}). Please use the manual form below.`,
          },
          { status: 200 }
        );
      }

      const data = await res.json();
      rawJson = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
    }

    const parsed = JSON.parse(rawJson);
    return NextResponse.json({ fallback: false, data: parsed }, { status: 200 });
  } catch {
    return NextResponse.json(
      { fallback: true, message: 'Could not parse workload. Please use the manual form below.' },
      { status: 200 }
    );
  }
}
