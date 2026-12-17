import { NextResponse } from 'next/server';
import { setCertificateStatus, deleteCertificate } from '@/lib/certificates';

export const dynamic = 'force-dynamic';

// PUT: admin only (protected in proxy.js) — revoke or restore a certificate.
export async function PUT(request, { params }) {
  const { id } = await params;
  const { status } = await request.json().catch(() => ({}));
  const updated = await setCertificateStatus(id, status);
  if (!updated) return NextResponse.json({ error: 'Certificate not found or invalid status' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin only (protected in proxy.js) — remove a certificate.
export async function DELETE(request, { params }) {
  const { id } = await params;
  if (!(await deleteCertificate(id))) {
    return NextResponse.json({ error: 'Certificate not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Certificate deleted' });
}