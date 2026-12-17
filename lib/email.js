import nodemailer from 'nodemailer';

// Sends via Google Workspace/Gmail SMTP using an App Password.
// Env vars (set in .env locally and in Vercel → Environment Variables):
//   GMAIL_USER            e.g. nico.paz.store@gmail.com
//   GMAIL_APP_PASSWORD    Google App Password (16 chars, needs 2-Step Verification)
//   CONTACT_NOTIFY_EMAIL  where alerts go (defaults to GMAIL_USER)
// Skips silently when not configured — contact form must never break.
let transporter = null;

function getTransporter() {
  const user = process.env.GMAIL_USER;
  const pass = process.env.GMAIL_APP_PASSWORD;
  if (!user || !pass) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
    });
  }
  return transporter;
}

export async function sendDropNotification({ to, product, lang = '', note = '' }) {
  const smtp = getTransporter();
  if (!smtp || !product) return false;

  const es = lang === 'es';
  const url = `https://nicopaz.com/${es ? 'es' : 'en'}/product/${product.id}`;
  try {
    await smtp.sendMail({
      from: `"Nico Paz Store" <${process.env.GMAIL_USER}>`,
      to,
      subject: es
        ? `¡EN VIVO! ${product.title} ya está disponible`
        : `LIVE NOW! ${product.title} is available`,
      text: es
        ? [
            '¡Acceso anticipado, crack!',
            '',
            `El drop que esperabas ya está vivo: ${product.title}`,
            note ? `\n${note}\n` : '',
            `Corré antes de que se agote: ${url}`,
            '',
            '— Nico Paz Store · Tienda Oficial',
          ].filter(Boolean).join('\n')
        : [
            'Early access, crack!',
            '',
            `The drop you were waiting for is live: ${product.title}`,
            note ? `\n${note}\n` : '',
            `Run before it's gone: ${url}`,
            '',
            '— Nico Paz Store · Official Store',
          ].filter(Boolean).join('\n'),
    });
    return true;
  } catch (err) {
    console.error('Drop email failed:', err.message);
    return false;
  }
}

export async function sendRestockNotification({ to, product, lang = '' }) {
  const smtp = getTransporter();
  if (!smtp) return false;

  const es = lang === 'es';
  const url = `https://nicopaz.com/${es ? 'es' : 'en'}/product/${product.id}`;
  try {
    await smtp.sendMail({
      from: `"Nico Paz Store" <${process.env.GMAIL_USER}>`,
      to,
      subject: es
        ? `¡Volvieron! ${product.title} está disponible`
        : `Back in stock! ${product.title} is available`,
      text: es
        ? [
            '¡Buenas noticias, crack!',
            '',
            `${product.title} acaba de volver al stock.`,
            '',
            `Consiguela acá: ${url}`,
            '',
            '— Nico Paz Store · Tienda Oficial',
          ].join('\n')
        : [
            'Good news, crack!',
            '',
            `${product.title} just came back in stock.`,
            '',
            `Grab it here: ${url}`,
            '',
            '— Nico Paz Store · Official Store',
          ].join('\n'),
    });
    return true;
  } catch (err) {
    console.error('Restock email failed:', err.message);
    return false;
  }
}

export async function sendContactNotification(message) {
  const smtp = getTransporter();
  if (!smtp) return false;

  const to = process.env.CONTACT_NOTIFY_EMAIL || process.env.GMAIL_USER;
  try {
    await smtp.sendMail({
      from: `"Nico Paz Store" <${process.env.GMAIL_USER}>`,
      to,
      replyTo: message.email,
      subject: `[Nico Paz Store] ${message.subject || 'New contact message'}`,
      text: [
        `New contact message from ${message.name} <${message.email}>`,
        '',
        message.message,
        '',
        `Language: ${message.lang || '-'} · Received: ${message.createdAt}`,
      ].join('\n'),
    });
    return true;
  } catch (err) {
    console.error('Contact email notification failed:', err.message);
    return false;
  }
}
