import { NextResponse } from 'next/server';
import { listAllPhotos } from '@/lib/fanphotos';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js) — moderation queue + everything.
export async function GET() {
  return NextResponse.json(await listAllPhotos());
}