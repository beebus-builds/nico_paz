import { NextResponse } from 'next/server';
import { issueCertificate } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// POST: admin only (protected in proxy.js) — issue a certificate for a product.
export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!body.productId) {
    return NextResponse.json({ error: 'productId is required' }, { status: 400 });
  }
  const cert = await issueCertificate(body);
  if (!cert) return NextResponse.json({ error: 'Product not found' }, { status: 404 });
  return NextResponse.json(cert, { status: 201 });
}