import { pool, initSchema } from './db.js';
import { getDictionary } from './i18n/dictionaries.js';
import { getProducts } from './products.js';

// Rule-based bilingual assistant: keyword intents over the fan's message,
// enriched with live data (order status, next fixture, price range).
// No external AI service — free, fast, and fully under our control.

const normalize = (s) =>
  String(s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const fill = (template, vars) => template.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');

async function findOrderByIdPrefix(prefix) {
  await initSchema();
  const { rows } = await pool.query(
    `SELECT id, status, created_at, total, jsonb_array_length(items)::int AS item_count
     FROM orders WHERE id ILIKE $1 LIMIT 1`,
    [`${prefix}%`]
  );
  return rows[0] || null;
}

async function getNextMatch() {
  await initSchema();
  const { rows } = await pool.query(
    'SELECT opponent, competition, kickoff FROM matches WHERE kickoff >= NOW() ORDER BY kickoff ASC LIMIT 1'
  );
  return rows[0] || null;
}

export async function answerQuestion({ message, lang = 'es' }) {
  const dict = getDictionary(lang === 'en' ? 'en' : 'es');
  const a = dict.assistant;
  const text = normalize(message);
  const locale = lang === 'en' ? 'en-US' : 'es-AR';
  const links = {
    shop: { label: a.links.shop, href: `/${lang}/shop` },
    faq: { label: a.links.faq, href: `/${lang}/faq` },
    contact: { label: a.links.contact, href: `/${lang}/contact` },
    story: { label: a.links.story, href: `/${lang}/story` },
  };

  const reply = (key, vars = {}, extra = {}) => ({
    text: fill(a.answers[key], vars),
    ...extra,
  });

  // 1 · Order tracking — needs an 6+ char hex id from the confirmation.
  if (/\b(pedido|order|track|seguimiento|estado|status|where is|donde esta|mi compra|my purchase)\b/.test(text)) {
    const idMatch = text.match(/\b[0-9a-f]{6,}\b/);
    if (idMatch) {
      const order = await findOrderByIdPrefix(idMatch[0].slice(0, 12));
      if (order) {
        const statusLabel = a.orderStatuses[order.status] || order.status;
        return reply('orderWithId', {
          id: order.id.slice(0, 8),
          status: statusLabel,
          date: new Date(order.created_at).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }),
        });
      }
      return { ...reply('orderNotFound'), escalate: true };
    }
    return reply('orderNoId');
  }

  // 2 · Next match.
  if (/\b(partido|match|juega|playing|fixture|calendario|schedule|cuando juegan|when do they play)\b/.test(text)) {
    const match = await getNextMatch();
    if (match) {
      const date = new Date(match.kickoff).toLocaleString(locale, {
        weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
      });
      return { ...reply('matchNext', { opponent: match.opponent, competition: match.competition || '—', date }), links: [links.home] };
    }
    return { ...reply('matchNone'), links: [links.shop] };
  }

  // 3 · Shipping & delivery.
  if (/\b(envio|envios|shipping|delivery|entrega|courier|tardan|how long|arrive|aduanas|customs|correo)\b/.test(text)) {
    return { ...reply('shipping'), links: [links.faq] };
  }

  // 4 · Returns & refunds.
  if (/\b(devolucion|devolver|return|cambio|exchange|reembolso|refund)\b/.test(text)) {
    return { ...reply('returns'), links: [links.faq] };
  }

  // 5 · Sizing.
  if (/\b(talle|tallas|size|sizes|chico|grande|fit|me queda|between sizes)\b/.test(text)) {
    return { ...reply('sizing'), escalate: true };
  }

  // 6 · Signed items & authenticity.
  if (/\b(firmado|firmados|signed|autentic|authentic|certificado|certificate|qr)\b/.test(text)) {
    return { ...reply('signed'), links: [links.shop] };
  }

  // 7 · Payment & security.
  if (/\b(pago|pagos|payment|tarjeta|card|paypal|transferencia|seguro|secure|estafa|scam)\b/.test(text)) {
    return reply('payment');
  }

  // 8 · Prices & discounts.
  if (/\b(precio|precios|price|prices|cuesta|cuanto vale|how much|caro|barato|descuento|discount|cupon|coupon|oferta|sale)\b/.test(text)) {
    const products = await getProducts();
    const prices = products.map((p) => p.price).filter((n) => Number.isFinite(n));
    const min = prices.length ? Math.min(...prices) : 0;
    const max = prices.length ? Math.max(...prices) : 0;
    return {
      ...reply('price', { min: min.toFixed(2), max: max.toFixed(2) }),
      links: [links.shop],
    };
  }

  // 9 · Jerseys.
  if (/\b(camiseta|camisetas|jersey|jerseys|polo|playera|remera|kit)\b/.test(text)) {
    return { ...reply('jersey'), links: [links.shop] };
  }

  // 10 · Who is Nico Paz.
  if (/\b(quien es|who is|biografia|bio|historia|story|about nico|about him)\b/.test(text)) {
    return { ...reply('who'), links: [links.story] };
  }

  // 11 · Contact & human help.
  if (/\b(contacto|contact|whatsapp|hablar|talk|email|correo|prensa|press|sponsor|marca|brand)\b/.test(text)) {
    return { ...reply('contact'), links: [links.contact], escalate: true };
  }

  // 12 · Greetings & thanks.
  if (/^(hola|hello|hey|buenas|hi|excelente|perfecto|gracias|thanks|thank you|che|dale|okay|ok)\b/.test(text) || text.length <= 3) {
    return { ...reply('greeting'), chips: a.chips };
  }

  // Fallback.
  return { ...reply('fallback'), chips: a.chips, escalate: true };
}