'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingCart, Menu, X } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import SunOfMayo from './SunOfMayo';
import { locales } from '@/lib/i18n/dictionaries';

function localized(lang, path) {
  if (path === '/') return `/${lang}`;
  return `/${lang}${path}`;
}

function stripLocale(pathname, lang) {
  if (pathname === `/${lang}`) return '/';
  return pathname.startsWith(`/${lang}/`) ? pathname.slice(lang.length + 1) : pathname;
}

export default function Navbar({ lang, dict }) {
  const { itemCount, subtotal } = useCart();
  const [open, setOpen] = React.useState(false);
  const pathname = usePathname() || `/${lang}`;
  const barePath = stripLocale(pathname, lang);

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur border-b-2 border-black">
        <div className="flag-bands h-2.5" aria-hidden="true" />
        <div className="container-custom flex items-center justify-between h-16 px-4 sm:px-6 lg:px-8">
          <Link href={`/${lang}`} className="flex items-center gap-2.5" aria-label={`Nico Paz — ${lang === 'es' ? 'Inicio' : 'Home'}`}>
            <SunOfMayo className="h-9 w-9 shrink-0" />
            <span className="font-display text-[26px] leading-none tracking-wide pt-1">NICO PAZ</span>
            <span className="hidden text-[10px] uppercase tracking-widest text-celeste-dark font-bold sm:inline">
              {dict.nav.brandSub}
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {dict.nav.links.map((link) => (
              <Link
                key={link.label}
                href={localized(lang, link.path)}
                className="group text-center leading-tight hover:text-celeste-dark transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
              >
                <span className="block font-display text-lg tracking-wide group-hover:underline underline-offset-4 decoration-sol decoration-2">
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center border-2 border-black font-display text-base tracking-wide" role="group" aria-label={dict.nav.languageLabel}>
              {locales.map((locale) => (
                <Link
                  key={locale}
                  href={`/${locale}${barePath === '/' ? '' : barePath}`}
                  hrefLang={locale}
                  aria-current={locale === lang ? 'true' : undefined}
                  className={`px-2.5 py-1 uppercase transition-colors ${
                    locale === lang ? 'bg-black text-white' : 'bg-white text-black hover:bg-celeste'
                  }`}
                >
                  {locale}
                </Link>
              ))}
            </div>
            <Link
              href={`/${lang}/cart`}
              className="relative flex items-center gap-2 h-10 px-3 border-2 border-black bg-celeste text-black hover:bg-black hover:text-white transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
              aria-label={`${dict.nav.cart} — ${itemCount}`}
            >
              <ShoppingCart size={19} />
              <span className="hidden sm:inline text-xs font-bold uppercase tracking-wider">{dict.nav.cart}</span>
              {itemCount > 0 && (
                <span className="absolute -top-2.5 -right-2.5 flex h-6 min-w-6 px-1 items-center justify-center rounded-full bg-sol text-[11px] text-black font-black border border-black">
                  {itemCount}
                </span>
              )}
            </Link>
            <button
              onClick={() => setOpen(true)}
              className="md:hidden text-black p-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-celeste-dark"
              aria-label={dict.nav.openMenu}
            >
              <Menu size={22} />
            </button>
          </div>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="h-full w-72 bg-white flex flex-col shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flag-bands h-2.5" aria-hidden="true" />
            <div className="p-5 border-b-2 border-black flex justify-between items-center">
              <span className="flex items-center gap-2 font-display text-2xl tracking-wide pt-1">
                <SunOfMayo className="h-8 w-8" /> NICO PAZ
              </span>
              <button onClick={() => setOpen(false)} className="text-black p-1" aria-label={dict.nav.closeMenu}>
                <X size={22} />
              </button>
            </div>
            <nav className="p-5" aria-label="Menu">
              {dict.nav.links.map((link) => (
                <Link
                  key={link.label}
                  href={localized(lang, link.path)}
                  onClick={() => setOpen(false)}
                  className="block py-3 border-b border-black/10 font-display text-2xl tracking-wide hover:text-celeste-dark transition-colors"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-2 pt-5 font-display text-xl tracking-wide">
                {locales.map((locale) => (
                  <Link
                    key={locale}
                    href={`/${locale}${barePath === '/' ? '' : barePath}`}
                    onClick={() => setOpen(false)}
                    className={`px-3 py-1 border-2 border-black uppercase ${
                      locale === lang ? 'bg-black text-white' : 'bg-white text-black'
                    }`}
                  >
                    {locale}
                  </Link>
                ))}
              </div>
            </nav>
            <div className="mt-auto p-5 border-t-2 border-black bg-celeste-light/30">
              <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-celeste-deep mb-1">{dict.nav.subtotal}</div>
              <div className="text-2xl font-black">${subtotal.toFixed(2)}</div>
              <Link href={`/${lang}/checkout`} onClick={() => setOpen(false)} className="mt-4 block w-full btn-primary text-center">
                {dict.nav.checkout}
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
