import { NextResponse } from 'next/server';
import { getPublishedPosts, createPost } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json(await getPublishedPosts());
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  if (!body.title?.en && !body.title?.es) {
    return NextResponse.json({ error: 'Title (EN or ES) is required' }, { status: 400 });
  }
  return NextResponse.json(await createPost(body), { status: 201 });
}
