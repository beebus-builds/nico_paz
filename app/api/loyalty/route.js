import { NextResponse } from 'next/server';
import { getLoyalty } from '@/lib/loyalty';

export const dynamic = 'force-dynamic';

// GET: public — a fan's own loyalty status (?email=). Returns nothing else.
export async function GET(request) {
  const email = new URL(request.url).searchParams.get('email') || '';
  const data = await getLoyalty(email);
  if (!data) return NextResponse.json({ error: 'Valid email required' }, { status: 400 });
  return NextResponse.json(data);
}