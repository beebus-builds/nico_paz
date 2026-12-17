import { NextResponse } from 'next/server';
import { getActiveCertificateForProduct } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// GET: public — the active certificate for a product (used by the
// "verified signed item" badge on product pages). 404 when there is none.
export async function GET(request, { params }) {
  const { productId } = await params;
  const cert = await getActiveCertificateForProduct(productId);
  if (!cert) return NextResponse.json({ error: 'No active certificate' }, { status: 404 });
  return NextResponse.json({ code: cert.code, serial: cert.serial, event: cert.event });
}