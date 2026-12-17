import { NextResponse } from 'next/server';
import { getBundles, createBundle } from '@/lib/bundles';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// GET: public — active bundles with resolved items + pricing.
// Admins can add ?all=true to also see hidden bundles.
export async function GET(request) {
  const all = new URL(request.url).searchParams.get('all') === 'true';
  if (all && !(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return NextResponse.json(await getBundles({ includeInactive: all }));
}

// POST: admin only (protected in proxy.js) — create a bundle.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!Array.isArray(body.itemIds) || body.itemIds.length < 2) {
    return NextResponse.json({ error: 'A bundle needs at least 2 items' }, { status: 400 });
  }
  return NextResponse.json(await createBundle(body), { status: 201 });
}