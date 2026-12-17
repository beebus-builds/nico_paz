import { NextResponse } from 'next/server';
import { locales, defaultLocale, getLocaleFromHeader } from './lib/i18n/dictionaries';
import { isAdminRequest } from './lib/auth';

const ADMIN_WRITE_PREFIXES = ['/api/products', '/api/posts', '/api/blob', '/api/matches', '/api/certificates', '/api/bundles', '/api/drops'];

function isAdminPath(pathname) {
  return /^\/(en|es)\/admin(\/|$)/.test(pathname);
}

function isAdminLoginPath(pathname) {
  return /^\/(en|es)\/admin\/login/.test(pathname);
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // --- Admin protection for API mutations + admin reads ---
  // Public: POST /api/cart/*, POST /api/orders (checkout), POST /api/leads (lead capture), POST /api/contact
  const isApiMutation = method !== 'GET' && ADMIN_WRITE_PREFIXES.some((p) => pathname.startsWith(p));
  const isOrdersAdminWrite = pathname.startsWith('/api/orders') && ['PUT', 'PATCH', 'DELETE'].includes(method);
  const isAdminApiGet =
    pathname.startsWith('/api/messages') ||
    pathname.startsWith('/api/posts/manage') ||
    pathname.startsWith('/api/certificates/manage') ||
    pathname.startsWith('/api/gift-cards/manage') ||
    pathname.startsWith('/api/fan-photos/manage') ||
    pathname.startsWith('/api/analytics') ||
    pathname.startsWith('/api/restock') ||
    pathname.startsWith('/api/leads') ||
    pathname.startsWith('/api/orders');
  const needsAdmin =
    (isApiMutation || isOrdersAdminWrite || (method === 'GET' && isAdminApiGet)) &&
    pathname !== '/api/admin/login';
  if (needsAdmin) {
    if (!(await isAdminRequest(request))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }

  // --- Locale redirect ---
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  if (!pathnameHasLocale) {
    if (pathname.startsWith('/api/')) return;
    const locale = getLocaleFromHeader(request.headers.get('accept-language')) || defaultLocale;
    request.nextUrl.pathname = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
    return NextResponse.redirect(request.nextUrl);
  }

  // --- Admin protection for dashboard pages ---
  if (isAdminPath(pathname) && !isAdminLoginPath(pathname)) {
    if (!(await isAdminRequest(request))) {
      const locale = pathname.split('/')[1];
      return NextResponse.redirect(new URL(`/${locale}/admin/login`, request.url));
    }
  }
  if (isAdminLoginPath(pathname) && (await isAdminRequest(request))) {
    const locale = pathname.split('/')[1];
    return NextResponse.redirect(new URL(`/${locale}/admin`, request.url));
  }
}

export const config = {
  matcher: [
    // PWA assets (manifest, service worker, icons) must bypass the locale
    // redirect so they resolve at the root, as the manifest/sw expect.
    '/((?!_next/static|_next/image|favicon.ico|images|icons|manifest.webmanifest|sw.js|llms.txt|sitemap.xml|robots.txt).*)',
  ],
};
