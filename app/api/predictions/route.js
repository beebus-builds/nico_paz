import { NextResponse } from 'next/server';
import { getPredictions, submitPrediction } from '@/lib/predictions';

export const dynamic = 'force-dynamic';

// GET: public — prediction leaderboard for a match (?matchId=).
export async function GET(request) {
  const matchId = new URL(request.url).searchParams.get('matchId');
  if (!matchId) return NextResponse.json({ error: 'matchId required' }, { status: 400 });
  return NextResponse.json(await getPredictions(matchId));
}

// POST: public — lock/update a prediction before kickoff.
export async function POST(request) {
  const { matchId, email, home, away } = await request.json().catch(() => ({}));
  if (!matchId) return NextResponse.json({ error: 'matchId required' }, { status: 400 });
  const result = await submitPrediction({ matchId, email, home, away });
  if (result.error === 'invalidEmail') return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  if (result.error === 'invalidScore') return NextResponse.json({ error: 'Invalid score' }, { status: 400 });
  if (result.error === 'notFound') return NextResponse.json({ error: 'Match not found' }, { status: 404 });
  if (result.error === 'locked') return NextResponse.json({ error: 'Predictions locked at kickoff' }, { status: 409 });
  return NextResponse.json(result, { status: 201 });
}