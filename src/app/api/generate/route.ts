// app/api/generate/route.ts
import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const { overview } = await req.json();

  const groqApiKey = process.env.GROQ_API_KEY;
  if (!groqApiKey) {
    return NextResponse.json({ error: 'Missing GROQ_API_KEY' }, { status: 500 });
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${groqApiKey}`,
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        {
          role: 'system',
          content: 'You are an assistant that returns a JSON object with fields "requirement", "condition", and "result" based on the input overview. Only return JSON. No explanation.',
        },
        {
          role: 'user',
          content: overview,
        },
      ],
      temperature: 0.3,
    }),
  });

  const result = await response.json();

  const raw = result.choices?.[0]?.message?.content?.trim();

  console.log('Groq raw response:', raw);

  if (!raw) {
    return NextResponse.json({ error: 'Empty response from Groq' }, { status: 500 });
  }

  // Try to extract valid JSON from the string using regex
  const match = raw.match(/\{[\s\S]*?\}/); // matches the first {...} block
  if (!match) {
    console.error('Failed to extract JSON from response:', raw);
    return NextResponse.json({ result: raw }, { status: 200 });
  }

  try {
    const parsed = JSON.parse(match[0]);
    return NextResponse.json({ result: parsed }, { status: 200 });
  } catch (err) {
    console.error('Failed to parse Groq response as JSON:', err);
    return NextResponse.json({ result: raw }, { status: 200 });
  }
}





