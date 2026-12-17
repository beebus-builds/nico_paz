import { NextResponse } from 'next/server';
import { answerQuestion } from '@/lib/assistant';

export const dynamic = 'force-dynamic';

// POST: public — the floating chat assistant. Rule-based, no API costs.
export async function POST(request) {
  const { message = '', lang = 'es' } = await request.json().catch(() => ({}));
  const answer = await answerQuestion({ message: String(message).slice(0, 500), lang: lang === 'en' ? 'en' : 'es' });
  return NextResponse.json(answer);
}