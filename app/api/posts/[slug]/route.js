import { NextResponse } from 'next/server';
import { getPostBySlug, updatePost, deletePost } from '@/lib/blog';

export const dynamic = 'force-dynamic';

export async function GET(request, { params }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  return NextResponse.json(post);
}

export async function PUT(request, { params }) {
  const { slug } = await params;
  const body = await request.json().catch(() => ({}));
  const updated = updatePost(slug, body);
  if (!updated) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(request, { params }) {
  const { slug } = await params;
  if (!deletePost(slug)) {
    return NextResponse.json({ error: 'Post not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Post deleted' });
}
