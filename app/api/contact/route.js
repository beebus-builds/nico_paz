import { NextResponse } from 'next/server';
import { createMessage } from '@/lib/messages';
import { sendContactNotification } from '@/lib/email';

export const dynamic = 'force-dynamic';

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const { name, email, subject, message, lang } = body;
  if (!name || !email || !message) {
    return NextResponse.json({ error: 'Name, email and message are required' }, { status: 400 });
  }
  const created = await createMessage({ name, email, subject, message, lang });
  await sendContactNotification(created);
  return NextResponse.json({ success: true, id: created.id }, { status: 201 });
}
