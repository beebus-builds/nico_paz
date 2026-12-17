import { NextResponse } from 'next/server';
import { updateDrop, deleteDrop } from '@/lib/drops';

export const dynamic = 'force-dynamic';

// PUT: admin only (protected in proxy.js) — reschedule a drop.
export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const updated = await updateDrop(id, body);
  if (!updated) return NextResponse.json({ error: 'Drop not found or invalid' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin only (protected in proxy.js) — remove a drop.
export async function DELETE(request, { params }) {
  const { id } = await params;
  if (!(await deleteDrop(id))) {
    return NextResponse.json({ error: 'Drop not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Drop deleted' });
}