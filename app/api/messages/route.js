import { NextResponse } from 'next/server';
import { getMessages } from '@/lib/messages';

export const dynamic = 'force-dynamic';

// Admin only (protected in proxy.js).
export async function GET() {
  return NextResponse.json(await getMessages());
}
