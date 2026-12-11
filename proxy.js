import { NextResponse } from 'next/server';
import { locales, defaultLocale, getLocaleFromHeader } from './lib/i18n/dictionaries';

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  );
  if (pathnameHasLocale) return;

  const locale = getLocaleFromHeader(request.headers.get('accept-language')) || defaultLocale;
  request.nextUrl.pathname = pathname === '/' ? `/${locale}` : `/${locale}${pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|images|llms.txt|sitemap.xml|robots.txt).*)',
  ],
};
