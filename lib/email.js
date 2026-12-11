// Best-effort email notification via Resend REST API (no SDK needed).
// Activates only when RESEND_API_KEY + CONTACT_NOTIFY_EMAIL are set.
// Never throws — contact submissions must not fail because of email.
export async function sendContactNotification(message) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_NOTIFY_EMAIL;
  if (!apiKey || !to) return false;

  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL || 'Nico Paz Store <onboarding@resend.dev>',
        to: [to],
        reply_to: message.email,
        subject: `[Nico Paz Store] ${message.subject || 'New contact message'}`,
        text: [
          `New contact message from ${message.name} <${message.email}>`,
          '',
          message.message,
          '',
          `Language: ${message.lang || '-'} · Received: ${message.createdAt}`,
        ].join('\n'),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}
