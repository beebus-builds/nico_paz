import { NextResponse } from 'next/server';
import { resolvePredictions } from '@/lib/predictions';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// PUT: admin — grade predictions after the final whistle.
export async function PUT(request) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { matchId, home, away } = await request.json().catch(() => ({}));
  const result = await resolvePredictions(matchId, home, away);
  if (!result) return NextResponse.json({ error: 'Match not found or invalid score' }, { status: 404 });
  return NextResponse.json(result);
}