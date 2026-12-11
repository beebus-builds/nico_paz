export const ADMIN_COOKIE = 'np_admin_token';

// Default only when ADMIN_PASSWORD env is not set (local dev).
// Set ADMIN_PASSWORD in .env / Vercel env vars for production.
const FALLBACK_PASSWORD = 'VamosPaz2026!';

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || FALLBACK_PASSWORD;
}

async function sha256(text) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function adminToken() {
  return sha256(`nico-paz-admin|${getAdminPassword()}`);
}

export function timingSafeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function isAdminRequest(request) {
  const token = request.cookies?.get?.(ADMIN_COOKIE)?.value;
  if (!token) return false;
  return timingSafeEqual(token, await adminToken());
}

export function checkPassword(password) {
  return timingSafeEqual(password || '', getAdminPassword());
}
