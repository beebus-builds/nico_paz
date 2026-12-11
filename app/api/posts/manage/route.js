import { NextResponse } from 'next/server';
import { getAllPosts } from '@/lib/blog';

export const dynamic = 'force-dynamic';

// Admin only (protected in proxy.js) — returns drafts too.
export async function GET() {
  return NextResponse.json(await getAllPosts());
}
