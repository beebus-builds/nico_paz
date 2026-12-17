import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { getCertificateByCode } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// GET: public — QR code (SVG) pointing at the public certificate page.
// The URL is built from the request origin so it works on any domain
// (localhost in dev, the real store in production).
export async function GET(request, { params }) {
  const { code } = await params;
  const cert = await getCertificateByCode(code);
  if (!cert) return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });

  const origin = new URL(request.url).origin;
  const svg = await QRCode.toString(`${origin}/cert/${cert.code}`, {
    type: 'svg',
    margin: 1,
    width: 240,
    errorCorrectionLevel: 'M',
    color: { dark: '#000000', light: '#ffffff' },
  });

  return new NextResponse(svg, {
    headers: {
      'Content-Type': 'image/svg+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=86400',
    },
  });
}