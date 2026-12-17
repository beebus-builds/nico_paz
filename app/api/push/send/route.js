import { NextResponse } from 'next/server';
import { sendPush, countSubscriptions } from '@/lib/push';
import { isAdminRequest } from '@/lib/auth';

export const dynamic = 'force-dynamic';

// POST: admin — broadcast a push notification to subscribers.
export async function POST(request) {
  if (!(await isAdminRequest(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { title, body, lang = 'all', url = '' } = await request.json().catch(() => ({}));
  if (!title || !body) {
    return NextResponse.json({ error: 'Title and body are required' }, { status: 400 });
  }
  const result = await sendPush({
    title: String(title).slice(0, 100),
    body: String(body).slice(0, 300),
    lang: ['all', 'en', 'es'].includes(lang) ? lang : 'all',
    url: String(url).slice(0, 200),
  });
  if (result.error) return NextResponse.json({ error: result.error }, { status: 503 });
  return NextResponse.json(result);
}