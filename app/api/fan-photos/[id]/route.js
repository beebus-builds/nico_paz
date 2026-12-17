import { NextResponse } from 'next/server';
import { setPhotoStatus, deleteFanPhoto } from '@/lib/fanphotos';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// PUT: admin — moderate a photo (approve / reject / back to pending).
export async function PUT(request, { params }) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  const { status } = await request.json().catch(() => ({}));
  const updated = await setPhotoStatus(id, status);
  if (!updated) return NextResponse.json({ error: 'Photo not found or invalid status' }, { status: 404 });
  return NextResponse.json(updated);
}

// DELETE: admin — remove a photo.
export async function DELETE(request, { params }) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { id } = await params;
  if (!(await deleteFanPhoto(id))) {
    return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
  }
  return NextResponse.json({ message: 'Photo deleted' });
}