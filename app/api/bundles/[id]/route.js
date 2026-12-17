import { NextResponse } from 'next/server';
import { updateBundle, deleteBundle } from '@/lib/bundles';

export const dynamic = 'force-dynamic';

// PUT: admin only (protected in proxy.js) — update a bundle.
export async function PUT(request, { params }) {
  const { id } = await params;
  const body = await request.json().catch(() => ({}));
  const updated = await updateBundle(id, body);
  if (!updated) return NextResponse.json({ error: 'Bundle not found' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin only (protected in proxy.js) — remove a bundle.
export async function DELETE(request, { params }) {
  const { id } = await params;
  if (!(await deleteBundle(id))) {
    return NextResponse.json({ error: 'Bundle not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Bundle deleted' });
}