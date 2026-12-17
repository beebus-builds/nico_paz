// Jersey personalization helpers — shared by the cart API (server) and the
// cart context / product page (client). Pure JS, no Node-only APIs.

export const PERSONALIZATION_PRICE = 15;
export const MAX_NAME_LENGTH = 12;

// Letters (any script), spaces, apostrophes, dots and hyphens only.
const NAME_RE = /^[\p{L}\p{M}\s'.-]{1,12}$/u;

/**
 * Validate + normalize a personalization request.
 * Returns { name, number? } or null when there is no usable name.
 */
export function sanitizePersonalization(input) {
  if (!input || typeof input !== 'object') return null;
  const name = String(input.name || '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, MAX_NAME_LENGTH);
  if (!name || !NAME_RE.test(name)) return null;

  let number = String(input.number ?? '').trim().replace(/\D/g, '').slice(0, 2);
  if (number) {
    const n = parseInt(number, 10);
    number = Number.isFinite(n) ? String(Math.max(0, Math.min(99, n))) : '';
  }
  return { name: name.toUpperCase(), ...(number ? { number } : {}) };
}

/** Stable cart line key: same product + same print = same line. */
export function lineKeyFor(productId, personalization) {
  if (!personalization?.name) return String(productId);
  const slug =
    `${personalization.name}${personalization.number ? `-${personalization.number}` : ''}`
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')
      .slice(0, 30) || 'x';
  return `${productId}:${slug}`;
}

/** Unit price incl. the personalization fee. */
export function personalizedPrice(product, personalization) {
  const base = Number(product?.price) || 0;
  return personalization?.name ? base + PERSONALIZATION_PRICE : base;
}

/** "MESSI · 10" for display in carts and orders. */
export function formatPersonalization(p) {
  if (!p?.name) return '';
  return p.number ? `${p.name} · ${p.number}` : p.name;
}