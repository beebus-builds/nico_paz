import { NextResponse } from 'next/server';
import { put } from '@vercel/blob';
import { listApprovedPhotos, createFanPhoto } from '@/lib/fanphotos';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 5 * 1024 * 1024;

// GET: public — approved fan wall photos.
export async function GET() {
  return NextResponse.json(await listApprovedPhotos());
}

// POST: public — fan upload (multipart: file, fanName, city, lang).
// Lands in the moderation queue as 'pending'; nothing goes public automatically.
export async function POST(request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: 'Uploads are not configured right now' }, { status: 503 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('file');
  if (!file || typeof file === 'string') {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }
  if (!file.type?.startsWith('image/')) {
    return NextResponse.json({ error: 'Only image files are allowed' }, { status: 400 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ error: 'Image is larger than 5MB' }, { status: 400 });
  }

  const fanName = String(formData.get('fanName') || '').trim();
  if (!fanName) {
    return NextResponse.json({ error: 'Fan name is required' }, { status: 400 });
  }

  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
  const name = `fan-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  try {
    const blob = await put(`fan-photos/${name}`, file, {
      access: 'public',
      contentType: file.type,
    });
    const photo = await createFanPhoto({
      url: blob.url,
      fanName,
      city: formData.get('city') || '',
      lang: formData.get('lang') || '',
    });
    return NextResponse.json({ success: true, id: photo.id, status: photo.status }, { status: 201 });
  } catch (err) {
    console.error('Fan photo upload error:', err);
    return NextResponse.json({ error: 'Upload failed' }, { status: 500 });
  }
}