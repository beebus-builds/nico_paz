import { NextResponse } from 'next/server';
import { locales, defaultLocale, getLocaleFromHeader } from './lib/i18n/dictionaries';
import { isAdminRequest } from './lib/auth';

const ADMIN_WRITE_PREFIXES = ['/api/products', '/api/posts', '/api/messages', '/api/blob'];

function isAdminPath(pathname) {
  return /^\/(en|es)\/admin(\/|$)/.test(pathname);
}

function isAdminLoginPath(pathname) {
  return /^\/(en|es)\/admin\/login/.test(pathname);
}

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const method = request.method;

  // --- Admin protection for API mutations + inbox ---
  const isApiMutation = method !== 'GET' && ADMIN_WRITE_PREFIXES.some((p) => pathname.startsWith(p));
  const isAdminApiGet = pathname.startsWith('/api/messages') || pathname.startsWith('/api/posts/manage');
  if ((isApiMutation || isAdminApiGet) && pathname !== '/api/admin/login') {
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
    '/((?!_next/static|_next/image|favicon.ico|images|llms.txt|sitemap.xml|robots.txt).*)',
  ],
};
