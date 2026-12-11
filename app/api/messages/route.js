import { NextResponse } from 'next/server';
import { getMessages } from '@/lib/messages';

export const dynamic = 'force-dynamic';

// Admin only (protected in proxy.js).
export function GET() {
  return NextResponse.json(getMessages());
}
