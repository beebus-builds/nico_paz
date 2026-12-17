import { NextResponse } from 'next/server';
import { getLeads, createLead } from '@/lib/leads';
import { attributeReferral } from '@/lib/referrals';

export const dynamic = 'force-dynamic';

// GET: admin-only (protected in proxy.js)
export async function GET() {
  return NextResponse.json(await getLeads());
}

// POST: public lead capture (footer newsletter, home band, blog/product CTAs)
export async function POST(request) {
  const { email, source = '', lang = '', ref = '' } = await request.json().catch(() => ({}));
  const clean = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
    return NextResponse.json({ error: 'Valid email is required' }, { status: 400 });
  }
  const lead = await createLead({ email: clean, source, lang });
  // Referral attribution (?ref=CODE links) — fire-and-forget.
  if (ref) attributeReferral({ code: ref, referredEmail: clean, type: 'lead' }).catch(() => {});
  return NextResponse.json({ success: true, id: lead.id, duplicate: lead.duplicate === true }, { status: 201 });
}
