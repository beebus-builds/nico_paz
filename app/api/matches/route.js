import { NextResponse } from 'next/server';
import { getAllMatches, createMatch } from '@/lib/matches';

export const dynamic = 'force-dynamic';

// GET: public — fixture list with derived phase (upcoming | matchday | past).
export async function GET() {
  return NextResponse.json(await getAllMatches());
}

// POST: admin only (protected in proxy.js) — add a fixture.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!body.opponent || !body.kickoff) {
    return NextResponse.json({ error: 'Opponent and kickoff are required' }, { status: 400 });
  }
  const match = await createMatch(body);
  if (!match) return NextResponse.json({ error: 'Invalid match data' }, { status: 400 });
  return NextResponse.json(match, { status: 201 });
}