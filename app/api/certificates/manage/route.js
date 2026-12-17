import { NextResponse } from 'next/server';
import { listCertificates } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js) — every certificate incl. revoked.
export async function GET() {
  return NextResponse.json(await listCertificates());
}