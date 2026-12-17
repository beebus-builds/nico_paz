import { NextResponse } from 'next/server';
import { updateMatch, deleteMatch } from '@/lib/matches';

export const dynamic = 'force-dynamic';

// PUT: admin only (protected in proxy.js) — update a fixture.
export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const updated = await updateMatch(id, body);
  if (!updated) return NextResponse.json({ error: 'Match not found or invalid' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin only (protected in proxy.js) — remove a fixture.
export async function DELETE(request, { params }) {
  const { id } = await params;
  if (!(await deleteMatch(id))) {
    return NextResponse.json({ error: 'Match not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Match deleted' });
}